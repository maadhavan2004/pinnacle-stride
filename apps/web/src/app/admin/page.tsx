'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Button, Badge, StairLoader } from '@ps/ui';
import {
  InquiryStatus,
  InquiryStatusEnum,
  ServiceTypeLabels,
  BudgetRangeLabels,
  TimelineOptionLabels,
} from '@ps/schemas';
import {
  Download,
  Search,
  CheckCircle,
  MessageSquare,
  Send,
  RefreshCw,
  Mail,
  Copy,
  Check,
  TrendingUp,
  Inbox,
  AlertCircle,
} from 'lucide-react';

interface InquiryRecord {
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
  notes?: { id: string; body: string; createdAt: string; authorName?: string }[];
}

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryRecord | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [newNote, setNewNote] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [authRequired, setAuthRequired] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const buildHeaders = (tokenOverride?: string | null) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    const token = tokenOverride ?? authToken;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  };

  // Fetch authenticated inquiries from protected backend endpoint
  const fetchInquiries = async (tokenOverride?: string | null) => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
      const token = tokenOverride ?? authToken;
      const res = await fetch(`${apiUrl}/inquiries/admin`, {
        credentials: 'include',
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      });

      if (res.status === 401 || res.status === 403) {
        setAuthRequired(true);
        setInquiries([]);
        setIsLoading(false);
        return;
      }

      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }

      const data = await res.json();
      const items = data.items || [];
      setAuthRequired(false);
      setInquiries(items);
      if (items.length > 0 && !selectedInquiry) {
        setSelectedInquiry(items[0]);
      }
    } catch (err: unknown) {
      setFetchError(err instanceof Error ? err.message : 'Unable to reach admin API endpoint.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run initial auth/triage fetch once on mount
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsSigningIn(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
      const res = await fetch(`${apiUrl}/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || data.message || 'Invalid email or password.');
      }

      setAuthToken(data.token || null);
      setAuthRequired(false);
      setLoginPassword('');
      await fetchInquiries(data.token || null);
    } catch (err: unknown) {
      setLoginError(err instanceof Error ? err.message : 'Sign in failed.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
      await fetch(`${apiUrl}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // ignore network error on logout
    }
    setAuthToken(null);
    setAuthRequired(true);
    setInquiries([]);
    setSelectedInquiry(null);
  };

  // Compute real metrics from loaded data
  const metrics = useMemo(() => {
    const total = inquiries.filter((i) => i.status !== 'SPAM').length;
    const newCount = inquiries.filter((i) => i.status === 'NEW').length;
    const contactedCount = inquiries.filter((i) => i.status === 'CONTACTED').length;
    const qualifiedCount = inquiries.filter((i) => i.status === 'QUALIFIED').length;
    const wonCount = inquiries.filter((i) => i.status === 'WON').length;
    return { total, newCount, contactedCount, qualifiedCount, wonCount };
  }, [inquiries]);

  const handleStatusChange = async (newStatus: InquiryStatus) => {
    if (!selectedInquiry) return;

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
      const res = await fetch(`${apiUrl}/inquiries/admin/${selectedInquiry.id}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: buildHeaders(),
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.status === 401) {
        setAuthRequired(true);
        return;
      }
      if (!res.ok) return;
    } catch {
      return;
    }

    const updated = inquiries.map((item) =>
      item.id === selectedInquiry.id ? { ...item, status: newStatus } : item
    );
    setInquiries(updated);
    setSelectedInquiry({ ...selectedInquiry, status: newStatus });
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInquiry || !newNote.trim()) return;

    const noteObj = {
      id: `note-${Date.now()}`,
      body: newNote.trim(),
      createdAt: new Date().toISOString(),
      authorName: 'Current Admin',
    };

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
      const res = await fetch(`${apiUrl}/inquiries/admin/${selectedInquiry.id}/notes`, {
        method: 'POST',
        credentials: 'include',
        headers: buildHeaders(),
        body: JSON.stringify({ body: newNote.trim() }),
      });
      if (res.status === 401) {
        setAuthRequired(true);
        return;
      }
      if (!res.ok) return;
    } catch {
      return;
    }

    const updatedNotes = [noteObj, ...(selectedInquiry.notes || [])];
    const updatedInquiry = { ...selectedInquiry, notes: updatedNotes };

    setSelectedInquiry(updatedInquiry);
    setInquiries(inquiries.map((iq) => (iq.id === selectedInquiry.id ? updatedInquiry : iq)));
    setNewNote('');
  };

  const handleCopyEmail = () => {
    if (!selectedInquiry) return;
    navigator.clipboard.writeText(selectedInquiry.email);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1500);
  };

  const handleExportCsv = () => {
    const valid = inquiries.filter((iq) => iq.status !== 'SPAM');
    const headers = [
      'ID',
      'Date (UTC)',
      'Full Name',
      'Email',
      'Company',
      'Service',
      'Budget',
      'Timeline',
      'Status',
      'Message',
    ];
    const rows = valid.map((iq) => [
      iq.id,
      iq.createdAt,
      `"${iq.fullName.replace(/"/g, '""')}"`,
      `"${iq.email}"`,
      `"${(iq.company || '').replace(/"/g, '""')}"`,
      iq.serviceType,
      iq.budget,
      iq.timeline,
      iq.status,
      `"${iq.message.replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `pinnaclestride_leads_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredInquiries = inquiries.filter((iq) => {
    const matchesStatus = statusFilter === 'ALL' || iq.status === statusFilter;
    const matchesSearch =
      !searchTerm ||
      iq.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      iq.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (iq.company && iq.company.toLowerCase().includes(searchTerm.toLowerCase())) ||
      iq.message.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  if (authRequired) {
    return (
      <div className="max-w-md mx-auto mt-12 p-6 sm:p-8 rounded-lg border border-border bg-surface space-y-5">
        <div className="space-y-1">
          <div className="text-caption font-medium text-accent-ink">Restricted access</div>
          <h1 className="text-h3 font-semibold text-text">Staff Portal Sign In</h1>
          <p className="text-caption text-text-muted leading-relaxed">
            Authenticate to view or triage client inquiries.
          </p>
        </div>

        {loginError && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-danger/10 border border-danger/25 text-danger text-caption flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{loginError}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label htmlFor="admin-email" className="text-caption font-medium text-text">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              className="w-full h-11 px-3 rounded-md text-body bg-bg border border-border-control text-text focus:outline-none focus:ring-2 focus:ring-accent"
              placeholder="owner@pinnaclestride.com"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="admin-password" className="text-caption font-medium text-text">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={loginPassword}
              onChange={(e) => setLoginPassword(e.target.value)}
              className="w-full h-11 px-3 rounded-md text-body bg-bg border border-border-control text-text focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>

          <Button
            type="submit"
            size="md"
            variant="primary"
            isLoading={isSigningIn}
            className="w-full"
          >
            Sign In
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {fetchError && (
        <div
          role="alert"
          className="p-3 rounded-lg bg-danger/10 border border-danger/25 text-danger text-caption flex items-center justify-between gap-2"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{fetchError}</span>
          </span>
          <Button size="sm" variant="secondary" onClick={() => fetchInquiries()}>
            Retry
          </Button>
        </div>
      )}
      {/* 1. Metric Overview Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-lg border border-border bg-surface space-y-1">
          <div className="text-caption text-text-subtle flex items-center justify-between">
            <span>Total Inquiries</span>
            <Inbox className="w-3.5 h-3.5 text-text-subtle" />
          </div>
          <div className="text-h2 font-semibold font-mono tracking-tight text-text">
            {metrics.total}
          </div>
          <div className="text-caption text-text-subtle">Excluding spam entries</div>
        </div>

        <div className="p-4 rounded-lg border border-border bg-surface space-y-1">
          <div className="text-caption text-text-subtle flex items-center justify-between">
            <span>Awaiting Triage</span>
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
          </div>
          <div className="text-h2 font-semibold font-mono tracking-tight text-accent-ink">
            {metrics.newCount}
          </div>
          <div className="text-caption text-text-subtle">Status: NEW</div>
        </div>

        <div className="p-4 rounded-lg border border-border bg-surface space-y-1">
          <div className="text-caption text-text-subtle flex items-center justify-between">
            <span>Qualified Pipeline</span>
            <TrendingUp className="w-3.5 h-3.5 text-warning" />
          </div>
          <div className="text-h2 font-semibold font-mono tracking-tight text-text">
            {metrics.qualifiedCount}
          </div>
          <div className="text-caption text-text-subtle">Ready for proposal</div>
        </div>

        <div className="p-4 rounded-lg border border-border bg-surface space-y-1">
          <div className="text-caption text-text-subtle flex items-center justify-between">
            <span>Milestones Won</span>
            <CheckCircle className="w-3.5 h-3.5 text-success" />
          </div>
          <div className="text-h2 font-semibold font-mono tracking-tight text-success">
            {metrics.wonCount}
          </div>
          <div className="text-caption text-text-subtle">Active engagements</div>
        </div>
      </div>

      {/* 2. Action & Filter Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-2">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-subtle" />
          <input
            type="text"
            placeholder="Search leads by name, email, company, keyword..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-2 rounded-md text-caption bg-surface border border-border-control text-text placeholder:text-text-subtle focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        {/* Filter Pills & Actions */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <div className="flex items-center p-0.5 rounded-lg border border-border bg-surface text-caption font-mono">
            {['ALL', 'NEW', 'QUALIFIED', 'WON', 'SPAM'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1.5 rounded-md text-caption transition-colors ${
                  statusFilter === st
                    ? 'bg-text text-bg font-medium'
                    : 'text-text-muted hover:text-text'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <Button
            size="sm"
            variant="secondary"
            onClick={() => fetchInquiries()}
            disabled={isLoading}
            aria-label="Refresh inquiries"
          >
            {isLoading ? (
              <StairLoader decorative />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </Button>

          <Button size="sm" variant="secondary" onClick={handleExportCsv}>
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </Button>

          <Button size="sm" variant="ghost" onClick={handleLogout}>
            Sign Out
          </Button>
        </div>
      </div>

      {/* 3. Split-Pane Triage View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Triage List (5 cols) */}
        <div className="lg:col-span-5 space-y-2">
          <div className="text-caption font-mono text-text-subtle px-1 flex items-center justify-between">
            <span>Queue ({filteredInquiries.length})</span>
            <span>Sorted by Recent</span>
          </div>

          <div className="space-y-1.5 max-h-[640px] overflow-y-auto pr-1">
            {filteredInquiries.map((iq) => {
              const isSelected = selectedInquiry?.id === iq.id;
              const dateStr = new Date(iq.createdAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              });

              return (
                <div
                  key={iq.id}
                  onClick={() => setSelectedInquiry(iq)}
                  className={`p-3.5 rounded-lg border cursor-pointer transition-colors ${
                    isSelected
                      ? 'border-accent bg-surface ring-1 ring-accent'
                      : 'border-border bg-surface hover:bg-surface-hover'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-surface-hover border border-border text-caption font-semibold text-text flex items-center justify-center">
                        {iq.fullName[0]}
                      </div>
                      <span className="font-medium text-caption text-text truncate max-w-[140px]">
                        {iq.fullName}
                      </span>
                    </div>

                    <Badge
                      variant={
                        iq.status === 'NEW'
                          ? 'info'
                          : iq.status === 'WON'
                            ? 'success'
                            : iq.status === 'SPAM'
                              ? 'default'
                              : 'warning'
                      }
                      size="sm"
                    >
                      {iq.status}
                    </Badge>
                  </div>

                  <div className="text-caption font-mono text-text-subtle mb-1 truncate">
                    {iq.company || 'Direct Client'} ·{' '}
                    <span className="text-text-muted">
                      {ServiceTypeLabels[iq.serviceType as keyof typeof ServiceTypeLabels] ||
                        iq.serviceType}
                    </span>
                  </div>

                  <p className="text-caption text-text-muted line-clamp-2 leading-relaxed">
                    {iq.message}
                  </p>

                  <div className="mt-2 pt-2 border-t border-border-subtle flex items-center justify-between text-caption font-mono text-text-subtle">
                    <span>
                      {BudgetRangeLabels[iq.budget as keyof typeof BudgetRangeLabels] || iq.budget}
                    </span>
                    <span>{dateStr}</span>
                  </div>
                </div>
              );
            })}

            {filteredInquiries.length === 0 && (
              <div className="p-8 text-center text-caption text-text-muted rounded-lg border border-dashed border-border bg-surface">
                No inquiries match your current filters.
              </div>
            )}
          </div>
        </div>

        {/* Right: Selected Lead Inspector & Notes (7 cols) */}
        <div className="lg:col-span-7">
          {selectedInquiry ? (
            <div className="p-5 sm:p-6 rounded-lg border border-border bg-surface space-y-5">
              {/* Lead Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-border">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 className="text-h3 font-semibold text-text">{selectedInquiry.fullName}</h2>
                    <Badge variant="default" size="sm">
                      {selectedInquiry.company || 'Individual'}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2 text-caption">
                    <a
                      href={`mailto:${selectedInquiry.email}`}
                      className="font-mono text-accent-ink hover:underline flex items-center gap-1"
                    >
                      <Mail className="w-3 h-3" />
                      <span>{selectedInquiry.email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email"
                      className="text-text-subtle hover:text-text p-1 rounded"
                    >
                      {copiedId ? (
                        <Check className="w-3 h-3 text-success" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Status Selector */}
                <div className="flex items-center gap-2">
                  <span className="text-caption font-mono text-text-subtle">State:</span>
                  <select
                    value={selectedInquiry.status}
                    onChange={(e) => handleStatusChange(e.target.value as InquiryStatus)}
                    className="h-9 px-2.5 rounded-md bg-surface-hover border border-border-control text-caption font-mono font-medium text-text focus:outline-none focus:ring-2 focus:ring-accent cursor-pointer"
                  >
                    {InquiryStatusEnum.options.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Requirement Specifications Grid */}
              <div className="grid grid-cols-3 gap-3 p-3.5 rounded-lg bg-bg-subtle border border-border text-caption font-mono">
                <div>
                  <div className="text-caption text-text-subtle">Target Solution</div>
                  <div className="font-medium text-text mt-0.5 truncate">
                    {ServiceTypeLabels[
                      selectedInquiry.serviceType as keyof typeof ServiceTypeLabels
                    ] || selectedInquiry.serviceType}
                  </div>
                </div>
                <div>
                  <div className="text-caption text-text-subtle">Indicative Budget</div>
                  <div className="font-medium text-text mt-0.5 truncate">
                    {BudgetRangeLabels[selectedInquiry.budget as keyof typeof BudgetRangeLabels] ||
                      selectedInquiry.budget}
                  </div>
                </div>
                <div>
                  <div className="text-caption text-text-subtle">Timeline</div>
                  <div className="font-medium text-text mt-0.5 truncate">
                    {TimelineOptionLabels[
                      selectedInquiry.timeline as keyof typeof TimelineOptionLabels
                    ] || selectedInquiry.timeline}
                  </div>
                </div>
              </div>

              {/* Inbound Requirements Message */}
              <div className="space-y-1.5">
                <div className="text-caption font-medium text-text-subtle">
                  Submitted Requirements
                </div>
                <div className="p-3.5 rounded-lg bg-bg-subtle border border-border text-caption text-text leading-relaxed whitespace-pre-wrap font-sans">
                  {selectedInquiry.message}
                </div>
              </div>

              {/* Internal Notes & Follow-up Trail */}
              <div className="space-y-3 pt-3 border-t border-border">
                <div className="flex items-center justify-between text-caption">
                  <div className="flex items-center gap-1.5 font-medium text-text">
                    <MessageSquare className="w-3.5 h-3.5 text-accent-ink" />
                    <span>Internal Activity & Notes</span>
                  </div>
                  <span className="text-caption font-mono text-text-subtle">
                    {selectedInquiry.notes?.length || 0} entries
                  </span>
                </div>

                {/* Add Note Form */}
                <form onSubmit={handleAddNote} className="space-y-2">
                  <textarea
                    rows={2}
                    placeholder="Log team feedback, qualification notes, or call reminders..."
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    className="w-full p-2.5 rounded-md text-caption bg-bg-subtle border border-border-control text-text placeholder:text-text-subtle focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                  <div className="flex justify-end">
                    <Button type="submit" size="sm" variant="primary" disabled={!newNote.trim()}>
                      <Send className="w-3 h-3" />
                      <span>Add Note</span>
                    </Button>
                  </div>
                </form>

                {/* Existing Notes */}
                <div className="space-y-2 pt-1 max-h-48 overflow-y-auto">
                  {selectedInquiry.notes?.map((n) => (
                    <div
                      key={n.id}
                      className="p-2.5 rounded-lg bg-bg-subtle border border-border text-caption space-y-1"
                    >
                      <div className="flex items-center justify-between text-caption font-mono text-text-subtle">
                        <span className="font-semibold text-text">{n.authorName || 'Admin'}</span>
                        <span>
                          {new Date(n.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-text-muted text-caption leading-relaxed">{n.body}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-caption text-text-muted border border-border rounded-lg bg-surface">
              Select an inquiry to view details and triage.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
