import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error.message || 'An unexpected error occurred.' };
  }

  override componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('App ErrorBoundary caught:', error, info);
  }

  override render(): React.ReactNode {
    if (this.state.hasError) {
      let friendlyMsg = 'Something unexpected happened while syncing your studio.';
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed?.operationType) {
          friendlyMsg = `Permission or sync issue during ${parsed.operationType} on ${parsed.path ?? 'data'}. Please ensure your email is verified and you are signed in.`;
        }
      } catch {
        if (this.state.errorMessage) {
          friendlyMsg = this.state.errorMessage;
        }
      }

      return (
        <div className="min-h-screen bg-[#FFF9F6] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl p-8 shadow-sm border border-[#EFE2E8] text-center">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#FFE9F0] flex items-center justify-center text-[#D85A82] font-display text-2xl font-bold">
              !
            </div>
            <h2 className="font-display text-xl font-bold text-[#332732] mb-2">
              Cozy Pocket Paused
            </h2>
            <p className="text-sm text-[#6B5A66] mb-6 leading-relaxed">{friendlyMsg}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-xl bg-[#D85A82] text-white text-sm font-semibold hover:bg-[#C34970] transition-colors cursor-pointer"
            >
              Reload Studio
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
