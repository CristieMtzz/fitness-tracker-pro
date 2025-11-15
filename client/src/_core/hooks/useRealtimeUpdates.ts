import { useEffect } from 'react';

/**
 * Hook para actualizar datos en tiempo real
 * Recibe un callback de refetch y un intervalo en milisegundos
 */
export function useRealtimeUpdates(refetch: () => void, interval: number = 30000) {
  useEffect(() => {
    const intervalId = setInterval(() => {
      refetch();
    }, interval);

    return () => clearInterval(intervalId);
  }, [refetch, interval]);
}
