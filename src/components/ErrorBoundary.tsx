import React from 'react';

interface State {
  hasError: boolean;
  message?: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; fallback?: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode; fallback?: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(error: Error) {
    console.error('UI ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;
      return (
        <div className="min-h-[40vh] flex flex-col items-center justify-center px-6 py-16 text-center">
          <p className="font-display text-3xl text-[#1A1918] dark:text-[#F3F2EE]">
            Something went wrong
          </p>
          <p className="mt-3 max-w-md text-sm text-[#5F5C56] dark:text-[#A9A59E]">
            {this.state.message || 'An unexpected rendering issue occurred. Please reload the page.'}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 px-5 py-2.5 text-sm font-medium bg-[#1A1918] text-[#F7F6F3] dark:bg-[#F3F2EE] dark:text-[#121211] hover:opacity-90 transition-opacity cursor-pointer"
          >
            Reload page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
