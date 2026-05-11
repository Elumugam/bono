import { Component } from "react";
import type { ErrorInfo, ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

/**
 * ErrorBoundary — catches any runtime React error that bubbles up.
 * Renders a user-facing fallback with a retry/refresh button.
 * Implements componentDidCatch to prevent blank screens on crash.
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMessage: "" };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error?.message ?? "An unexpected error occurred.",
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    // Log to console in dev; in production this could go to a monitoring service
    console.error("[ErrorBoundary] Caught error:", error, info.componentStack);
  }

  handleRetry = (): void => {
    this.setState({ hasError: false, errorMessage: "" });
  };

  handleRefresh = (): void => {
    window.location.reload();
  };

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;

    return (
      <div
        className="min-h-screen flex items-center justify-center bg-background p-6"
        data-ocid="error_boundary.page"
        role="alert"
        aria-live="assertive"
      >
        <div className="max-w-md w-full text-center space-y-5">
          {/* Icon */}
          <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center mx-auto">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-destructive"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
          </div>

          {/* Heading */}
          <div className="space-y-2">
            <h1 className="font-display font-bold text-xl text-foreground">
              Something went wrong
            </h1>
            <p className="text-sm text-muted-foreground leading-relaxed">
              An unexpected error occurred in the application. Your data is
              safe. Please retry or refresh the page to continue.
            </p>
          </div>

          {/* Error detail (collapsed for cleanliness) */}
          {this.state.errorMessage && (
            <details className="text-left">
              <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground transition-colors">
                Error details
              </summary>
              <p className="mt-2 text-xs text-destructive font-mono bg-destructive/5 rounded-lg p-3 break-words">
                {this.state.errorMessage}
              </p>
            </details>
          )}

          {/* Actions */}
          <div className="flex gap-3 justify-center flex-wrap">
            <button
              type="button"
              onClick={this.handleRetry}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:bg-primary/90 transition-colors min-h-[44px]"
              data-ocid="error_boundary.retry.button"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={this.handleRefresh}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border text-foreground font-semibold text-sm hover:bg-muted/50 transition-colors min-h-[44px]"
              data-ocid="error_boundary.refresh.button"
            >
              Refresh Page
            </button>
          </div>

          {/* Branding */}
          <p className="text-xs text-muted-foreground/50">
            BONO Legal Platform
          </p>
        </div>
      </div>
    );
  }
}
