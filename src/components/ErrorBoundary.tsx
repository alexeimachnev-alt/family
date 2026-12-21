import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Kept quiet in production WebView
  }

  private handleReload = () => {
    window.location.href = '/';
  };

  private handleReset = () => {
    try {
      window.localStorage.removeItem('love-home-storage-v2');
    } catch {
      // Ignore
    }
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-canvas text-ink-primary flex items-center justify-center p-6">
          <div className="w-full max-w-sm bg-surface border border-line rounded-3xl p-6 text-center shadow-soft">
            <p className="text-[18px] font-bold font-display mb-2">Что-то пошло не так</p>
            <p className="text-[14px] text-ink-muted mb-5">
              Попробуйте перезагрузить экран. Если ошибка повторится, можно очистить локальный кэш.
            </p>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={this.handleReload}
                className="w-full h-11 rounded-2xl accent-gradient text-white font-medium text-[14px]"
              >
                Перезагрузить
              </button>
              <button
                type="button"
                onClick={this.handleReset}
                className="w-full h-11 rounded-2xl bg-surface-muted text-ink-secondary font-medium text-[14px]"
              >
                Сбросить кэш данных
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
