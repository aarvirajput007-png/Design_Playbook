import { Component, type ReactNode } from 'react';

/** Shows the error and a way out instead of unmounting the whole app to a blank page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div className="mx-auto mt-20 max-w-[560px] rounded-xl border border-[#5c2e2a] bg-surface p-6 text-[14px]">
        <div className="font-semibold">Something went wrong on this page</div>
        <p className="mt-1 text-muted">Reloading usually fixes it. If it keeps happening, share the message below.</p>
        <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-[#101515] p-3 font-mono text-[12px] text-[#f97066]">{error.message}</pre>
        <div className="mt-3 flex gap-2">
          <button className="btn btn-primary" onClick={() => location.reload()}>
            Reload
          </button>
          <button className="btn" onClick={() => this.setState({ error: null })}>
            Try again
          </button>
        </div>
      </div>
    );
  }
}
