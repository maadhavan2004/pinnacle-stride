'use client';

import React, { useEffect } from 'react';
import { Container, Button } from '@ps/ui';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Application runtime error boundary caught:', error);
  }, [error]);

  return (
    <div className="py-24 md:py-32 flex items-center justify-center">
      <Container size="narrow">
        <div className="text-center space-y-5">
          <div className="w-11 h-11 rounded-lg bg-danger/10 border border-danger/25 text-danger flex items-center justify-center mx-auto">
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>

          <span className="block text-caption font-medium text-danger">
            500 · Unexpected error
          </span>

          <h1 className="text-h2 font-semibold tracking-tight text-text">
            Something went wrong
          </h1>

          <p className="text-body text-text-muted max-w-md mx-auto leading-relaxed">
            Our error log recorded this issue. You can try loading this view again.
          </p>

          <div className="pt-2 flex items-center justify-center">
            <Button size="md" variant="primary" onClick={() => reset()}>
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Try again</span>
            </Button>
          </div>
        </div>
      </Container>
    </div>
  );
}
