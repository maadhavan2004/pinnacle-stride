import React from 'react';
import { Container, Button } from '@ps/ui';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error) {
    console.error('Application runtime error boundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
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
                <Button
                  size="md"
                  variant="primary"
                  onClick={() => this.setState({ hasError: false, error: null })}
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  <span>Try again</span>
                </Button>
              </div>
            </div>
          </Container>
        </div>
      );
    }

    return this.props.children;
  }
}
