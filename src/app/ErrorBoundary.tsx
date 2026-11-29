import { Component, type ErrorInfo, type ReactNode } from 'react';
import { ErrorState } from '../design/primitives';

interface Props { children: ReactNode }
interface State { error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('StudentOS crash:', error, info.componentStack);
  }

  render(): ReactNode {
    if (this.state.error) {
      return (
        <div style={{ maxWidth: 560, margin: '15vh auto', padding: 24 }}>
          <h1 style={{ fontFamily: 'var(--font-display)', marginBottom: 12 }}>StudentOS hit a snag</h1>
          <ErrorState
            message={this.state.error.message}
            onRetry={() => { this.setState({ error: null }); window.location.reload(); }}
          />
        </div>
      );
    }
    return this.props.children;
  }
}
