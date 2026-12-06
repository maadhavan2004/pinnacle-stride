'use client';

import React, { useEffect, useState } from 'react';

interface ProbeState {
  status: 'checking' | 'live' | 'offline';
  latencyMs: number | null;
}

export const AdminApiStatus: React.FC<{ variant?: 'badge' | 'sidebar' }> = ({
  variant = 'badge',
}) => {
  const [probe, setProbe] = useState<ProbeState>({ status: 'checking', latencyMs: null });

  useEffect(() => {
    let active = true;

    const check = async () => {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
      const t0 = performance.now();
      try {
        const res = await fetch(`${apiUrl}/health/live`, { cache: 'no-store' });
        const ms = Math.round(performance.now() - t0);
        if (!active) return;
        setProbe({ status: res.ok ? 'live' : 'offline', latencyMs: res.ok ? ms : null });
      } catch {
        if (!active) return;
        setProbe({ status: 'offline', latencyMs: null });
      }
    };

    check();
    const interval = setInterval(check, 30000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  if (variant === 'sidebar') {
    return (
      <div className="p-2.5 rounded-lg border border-border bg-surface text-caption space-y-1">
        <div className="text-text-subtle flex items-center justify-between">
          <span>API Status</span>
          <span
            className={`font-mono font-semibold ${
              probe.status === 'live'
                ? 'text-success'
                : probe.status === 'offline'
                  ? 'text-danger'
                  : 'text-text-muted'
            }`}
          >
            {probe.status === 'live' ? 'online' : probe.status === 'offline' ? 'offline' : '...'}
          </span>
        </div>
        <div className="text-text-subtle flex items-center justify-between">
          <span>Latency</span>
          <span className="font-mono text-text">
            {probe.latencyMs !== null ? `${probe.latencyMs}ms` : '—'}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="hidden sm:flex items-center gap-1.5 font-mono text-caption text-text-subtle">
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          probe.status === 'live'
            ? 'bg-success'
            : probe.status === 'offline'
              ? 'bg-danger'
              : 'bg-warning animate-pulse'
        }`}
      />
      <span>
        {probe.status === 'live'
          ? `API Live${probe.latencyMs !== null ? ` (${probe.latencyMs}ms)` : ''}`
          : probe.status === 'offline'
            ? 'API Offline'
            : 'Checking API...'}
      </span>
    </div>
  );
};
