import { ShieldAlert } from 'lucide-react';
import type { ErrorInfo, ReactNode } from 'react';
import { Component, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';
import { DemoProvider } from './store/DemoContext';

class ErrorBoundary extends Component<{ children: ReactNode }, { error: boolean }> {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('NetShield X could not render', error, info.componentStack);
  }
  render() {
    return this.state.error ? (
      <div className="flex min-h-screen items-center justify-center p-6">
        <div className="panel max-w-md p-8 text-center">
          <ShieldAlert className="mx-auto mb-5 text-cyan-400" size={36} />
          <h1 className="text-xl font-semibold">Let’s reconnect your workspace.</h1>
          <p className="mb-6 mt-3 text-sm leading-7 text-slate-400">
            The demo encountered an unexpected error. Reload to try again, or restore the sample
            data if the issue persists.
          </p>
          <div className="flex justify-center gap-3">
            <button className="btn btn-secondary" onClick={() => location.reload()}>
              Reload
            </button>
            <button
              className="btn btn-primary"
              onClick={() => {
                try {
                  localStorage.removeItem('netshield-x-demo-v1');
                } catch {
                  /* Reload remains available. */
                }
                location.reload();
              }}
            >
              Restore demo data
            </button>
          </div>
        </div>
      </div>
    ) : (
      this.props.children
    );
  }
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <DemoProvider>
        <App />
      </DemoProvider>
    </ErrorBoundary>
  </StrictMode>,
);
