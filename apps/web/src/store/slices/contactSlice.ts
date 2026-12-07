import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { InquiryInput } from '@ps/schemas';
import { API_URL } from '@/lib/env';

interface ContactState {
  isSubmitting: boolean;
  isJustSubmitted: boolean;
  isSuccess: boolean;
  apiError: string | null;
}

const initialState: ContactState = {
  isSubmitting: false,
  isJustSubmitted: false,
  isSuccess: false,
  apiError: null,
};

export const submitInquiry = createAsyncThunk<void, InquiryInput, { rejectValue: string }>(
  'contact/submitInquiry',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_URL}/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return rejectWithValue(
          errorData.detail || errorData.message || 'Failed to submit inquiry. Please try again.'
        );
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : '';
      return rejectWithValue(
        message && !message.toLowerCase().includes('failed to fetch')
          ? message
          : 'Unable to reach our inquiry server right now. Please try submitting again, or email hello@pinnaclestride.com directly.'
      );
    }
  }
);

const contactSlice = createSlice({
  name: 'contact',
  initialState,
  reducers: {
    clearContactError(state) {
      state.apiError = null;
    },
    markContactSuccess(state) {
      state.isJustSubmitted = false;
      state.isSuccess = true;
    },
    resetContactState(state) {
      state.isSubmitting = false;
      state.isJustSubmitted = false;
      state.isSuccess = false;
      state.apiError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitInquiry.pending, (state) => {
        state.isSubmitting = true;
        state.apiError = null;
      })
      .addCase(submitInquiry.fulfilled, (state) => {
        state.isSubmitting = false;
        state.isJustSubmitted = true;
      })
      .addCase(submitInquiry.rejected, (state, action) => {
        state.isSubmitting = false;
        state.apiError =
          action.payload ||
          'A network error occurred. Please check your connection or email us directly.';
      });
  },
});

export const { clearContactError, markContactSuccess, resetContactState } = contactSlice.actions;
export default contactSlice.reducer;
