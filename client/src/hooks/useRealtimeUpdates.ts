import { useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';

export function useRealtimeUpdates(clientId: string | number | undefined) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!clientId) return;

    // Conectar a actualizaciones de rutinas
    const routineEventSource = new EventSource(`/api/sse/routines/${clientId}`);
    
    routineEventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'routine_assigned') {
          // Invalidar queries relacionadas con rutinas
          queryClient.invalidateQueries({ queryKey: ['routine', clientId] });
          queryClient.invalidateQueries({ queryKey: ['routines'] });
        }
      } catch (error) {
        console.error('Error parsing routine update:', error);
      }
    };

    routineEventSource.onerror = () => {
      console.error('Routine SSE connection error');
      routineEventSource.close();
    };

    // Conectar a actualizaciones de progreso
    const progressEventSource = new EventSource(`/api/sse/progress/${clientId}`);
    
    progressEventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'workout_logged') {
          // Invalidar queries relacionadas con workouts y progreso
          queryClient.invalidateQueries({ queryKey: ['workouts'] });
          queryClient.invalidateQueries({ queryKey: ['progress'] });
          queryClient.invalidateQueries({ queryKey: ['personalRecords'] });
          queryClient.invalidateQueries({ queryKey: ['clientDashboard'] });
        }
      } catch (error) {
        console.error('Error parsing progress update:', error);
      }
    };

    progressEventSource.onerror = () => {
      console.error('Progress SSE connection error');
      progressEventSource.close();
    };

    // Limpiar conexiones al desmontar
    return () => {
      routineEventSource.close();
      progressEventSource.close();
    };
  }, [clientId, queryClient]);
}

