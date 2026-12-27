import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error) {
    console.error('Application boundary caught error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5F7F5] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-xl border border-[#123D2D]/15 p-8 text-center">
            <h2 className="font-display text-2xl font-semibold text-[#123D2D]">
              Something interrupted this view
            </h2>
            <p className="mt-3 text-sm text-[#252B27]/80">
              Please reload the page to restore your session safely.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 px-5 py-2.5 rounded-lg bg-[#123D2D] text-white text-sm font-medium hover:bg-[#245B43] transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
