import { ReactNode } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { Spinner } from '../shared/Spinner';

export function AuthGate({ children }: { children: ReactNode }) {
  const { loading, error } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center gap-4">
        <Spinner size="lg" />
        <p className="text-gray-500 text-sm">Connecting to server...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center gap-4 p-4">
        <div className="text-4xl">⚠️</div>
        <h2 className="text-xl font-bold text-white">Connection Failed</h2>
        <p className="text-gray-400 text-sm text-center max-w-sm">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
