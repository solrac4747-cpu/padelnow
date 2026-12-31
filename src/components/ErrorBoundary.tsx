import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Error inesperado en la aplicación.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('[PadelPulse ErrorBoundary]', error);
  }

  private handleReload = () => {
    this.setState({ hasError: false, message: '' });
    window.location.reload();
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      let friendly = 'Ocurrió un problema inesperado al validar permisos o cargar la vista.';
      if (this.state.message.includes('Missing or insufficient permissions')) {
        friendly = 'No tienes permisos suficientes para acceder a este recurso.';
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-[#090B10] px-4 text-slate-100">
          <div className="w-full max-w-md rounded-2xl border border-rose-500/40 bg-[#121620] p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-400">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 font-display text-xl font-extrabold text-white">
              Error de aplicación
            </h1>
            <p className="mt-2 text-sm text-slate-300">{friendly}</p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#C8F135] px-5 py-2.5 text-sm font-extrabold text-[#090B10] transition hover:bg-[#d6f75e]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Recargar PadelPulse
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
