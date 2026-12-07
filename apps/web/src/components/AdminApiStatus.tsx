import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { checkApiHealth } from '@/store/slices/inquiriesSlice';

export const AdminApiStatus: React.FC<{ variant?: 'badge' | 'sidebar' }> = ({
  variant = 'badge',
}) => {
  const dispatch = useAppDispatch();
  const probe = useAppSelector((state) => state.inquiries.apiProbe);

  useEffect(() => {
    dispatch(checkApiHealth());
    const interval = setInterval(() => {
      dispatch(checkApiHealth());
    }, 30000);
    return () => {
      clearInterval(interval);
    };
  }, [dispatch]);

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
