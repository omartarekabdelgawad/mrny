import { Component, type ReactNode } from 'react';
import { Button } from './Button';
import { EmptyState } from './Card';
import { Screen } from './Screen';

/** Catches crashes while drawing. React only supports this with a class component. */
export class ErrorScreen extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <Screen tabs={false}>
        <EmptyState title="Something went wrong">
          <p>Your workouts are safe. Reload MRNY to continue where you were.</p>
          <Button
            variant="primary"
            onClick={() => {
              window.location.hash = '';
              window.location.reload();
            }}
          >
            Reload
          </Button>
        </EmptyState>
      </Screen>
    );
  }
}
