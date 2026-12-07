import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { InquiryStatus } from '@ps/schemas';
import { API_URL } from '@/lib/env';

export interface InquiryNoteRecord {
  id: string;
  body: string;
  createdAt: string;
  authorName?: string;
}

export interface InquiryRecord {
  id: string;
  fullName: string;
  email: string;
  company?: string | null;
  serviceType: string;
  budget: string;
  timeline: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
  notes?: InquiryNoteRecord[];
}

export interface ApiProbeState {
  status: 'checking' | 'live' | 'offline';
  latencyMs: number | null;
}

interface InquiriesState {
  items: InquiryRecord[];
  selectedId: string | null;
  searchTerm: string;
  statusFilter: string;
  isLoading: boolean;
  authRequired: boolean;
  authToken: string | null;
  loginError: string | null;
  isSigningIn: boolean;
  fetchError: string | null;
  apiProbe: ApiProbeState;
}

const initialState: InquiriesState = {
  items: [],
  selectedId: null,
  searchTerm: '',
  statusFilter: 'ALL',
  isLoading: false,
  authRequired: false,
  authToken: null,
  loginError: null,
  isSigningIn: false,
  fetchError: null,
  apiProbe: { status: 'checking', latencyMs: null },
};

function buildHeaders(token: string | null): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export const checkApiHealth = createAsyncThunk('inquiries/checkApiHealth', async () => {
  const t0 = performance.now();
  try {
    const res = await fetch(`${API_URL}/health/live`, { cache: 'no-store' });
    const ms = Math.round(performance.now() - t0);
    return { status: res.ok ? ('live' as const) : ('offline' as const), latencyMs: res.ok ? ms : null };
  } catch {
    return { status: 'offline' as const, latencyMs: null };
  }
});

export const fetchInquiries = createAsyncThunk<
  { items: InquiryRecord[]; authRequired: boolean },
  string | null | undefined,
  { state: { inquiries: InquiriesState }; rejectValue: string }
>('inquiries/fetchInquiries', async (tokenOverride, { getState, rejectWithValue }) => {
  const token = tokenOverride !== undefined ? tokenOverride : getState().inquiries.authToken;
  try {
    const res = await fetch(`${API_URL}/inquiries/admin`, {
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });

    if (res.status === 401 || res.status === 403) {
      return { items: [], authRequired: true };
    }

    if (!res.ok) {
      return rejectWithValue(`Server returned HTTP ${res.status}`);
    }

    const data = await res.json();
    return { items: data.items || [], authRequired: false };
  } catch (err: unknown) {
    return rejectWithValue(
      err instanceof Error ? err.message : 'Unable to reach admin API endpoint.'
    );
  }
});

export const loginAdmin = createAsyncThunk<
  { token: string | null },
  { email: string; password: string },
  { state: { inquiries: InquiriesState }; rejectValue: string }
>('inquiries/loginAdmin', async ({ email, password }, { dispatch, rejectWithValue }) => {
  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      return rejectWithValue(data.detail || data.message || 'Invalid email or password.');
    }

    const token: string | null = data.token || null;
    await dispatch(fetchInquiries(token));
    return { token };
  } catch (err: unknown) {
    return rejectWithValue(err instanceof Error ? err.message : 'Sign in failed.');
  }
});

export const logoutAdmin = createAsyncThunk('inquiries/logoutAdmin', async () => {
  try {
    await fetch(`${API_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
  } catch {
    // ignore network error on logout
  }
});

export const updateInquiryStatus = createAsyncThunk<
  { id: string; status: InquiryStatus; unauthorized?: boolean },
  { id: string; status: InquiryStatus },
  { state: { inquiries: InquiriesState } }
>('inquiries/updateStatus', async ({ id, status }, { getState }) => {
  const token = getState().inquiries.authToken;
  const res = await fetch(`${API_URL}/inquiries/admin/${id}/status`, {
    method: 'PATCH',
    credentials: 'include',
    headers: buildHeaders(token),
    body: JSON.stringify({ status }),
  });

  if (res.status === 401) {
    return { id, status, unauthorized: true };
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return { id, status };
});

export const addInquiryNote = createAsyncThunk<
  { id: string; note?: InquiryNoteRecord; unauthorized?: boolean },
  { id: string; body: string },
  { state: { inquiries: InquiriesState } }
>('inquiries/addNote', async ({ id, body }, { getState }) => {
  const token = getState().inquiries.authToken;
  const trimmed = body.trim();
  const res = await fetch(`${API_URL}/inquiries/admin/${id}/notes`, {
    method: 'POST',
    credentials: 'include',
    headers: buildHeaders(token),
    body: JSON.stringify({ body: trimmed }),
  });

  if (res.status === 401) {
    return { id, unauthorized: true };
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const created = await res.json().catch(() => null);
  const noteObj: InquiryNoteRecord = {
    id: created?.id || `note-${Date.now()}`,
    body: created?.body || trimmed,
    createdAt: created?.createdAt || new Date().toISOString(),
    authorName: created?.authorName || 'Current Admin',
  };
  return { id, note: noteObj };
});

const inquiriesSlice = createSlice({
  name: 'inquiries',
  initialState,
  reducers: {
    setSelectedInquiryId(state, action: PayloadAction<string | null>) {
      state.selectedId = action.payload;
    },
    setSearchTerm(state, action: PayloadAction<string>) {
      state.searchTerm = action.payload;
    },
    setStatusFilter(state, action: PayloadAction<string>) {
      state.statusFilter = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkApiHealth.fulfilled, (state, action) => {
        state.apiProbe = action.payload;
      })
      .addCase(fetchInquiries.pending, (state) => {
        state.isLoading = true;
        state.fetchError = null;
      })
      .addCase(fetchInquiries.fulfilled, (state, action) => {
        state.isLoading = false;
        state.authRequired = action.payload.authRequired;
        state.items = action.payload.items;
        if (!action.payload.authRequired && action.payload.items.length > 0 && !state.selectedId) {
          state.selectedId = action.payload.items[0]!.id;
        }
      })
      .addCase(fetchInquiries.rejected, (state, action) => {
        state.isLoading = false;
        state.fetchError = action.payload || 'Unable to reach admin API endpoint.';
      })
      .addCase(loginAdmin.pending, (state) => {
        state.isSigningIn = true;
        state.loginError = null;
      })
      .addCase(loginAdmin.fulfilled, (state, action) => {
        state.isSigningIn = false;
        state.authToken = action.payload.token;
        state.authRequired = false;
      })
      .addCase(loginAdmin.rejected, (state, action) => {
        state.isSigningIn = false;
        state.loginError = action.payload || 'Sign in failed.';
      })
      .addCase(logoutAdmin.fulfilled, (state) => {
        state.authToken = null;
        state.authRequired = true;
        state.items = [];
        state.selectedId = null;
      })
      .addCase(updateInquiryStatus.fulfilled, (state, action) => {
        if (action.payload.unauthorized) {
          state.authRequired = true;
          return;
        }
        const target = state.items.find((item) => item.id === action.payload.id);
        if (target) {
          target.status = action.payload.status;
        }
      })
      .addCase(addInquiryNote.fulfilled, (state, action) => {
        if (action.payload.unauthorized) {
          state.authRequired = true;
          return;
        }
        if (!action.payload.note) return;
        const target = state.items.find((item) => item.id === action.payload.id);
        if (target) {
          target.notes = [action.payload.note, ...(target.notes || [])];
        }
      });
  },
});

export const { setSelectedInquiryId, setSearchTerm, setStatusFilter } = inquiriesSlice.actions;
export default inquiriesSlice.reducer;
