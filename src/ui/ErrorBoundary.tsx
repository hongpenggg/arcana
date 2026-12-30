import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from './Button.js';

interface Props {
  children: ReactNode;
  /** Changing this clears the error, for example on navigation. */
  resetKey?: string;
  /** Shown instead of the whole-page message. */
  fallback?: ReactNode;
}

export class ErrorBoundary extends Component<Props, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }

  componentDidUpdate(prev: Props) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null });
  }

  render() {
    if (!this.state.error) return this.props.children;
    if (this.props.fallback !== undefined) return this.props.fallback;
    return (
      <div role="alert" className="panel m-4 max-w-reading p-5">
        <h1 tabIndex={-1} className="text-2xl">
          This page could not be shown
        </h1>
        <p className="mt-2">
          Something failed while loading it. Anything saved in your Grimoire is unaffected. Reload to try again.
        </p>
        <Button className="mt-4" onClick={() => window.location.reload()}>
          Reload the page
        </Button>
      </div>
    );
  }
}
