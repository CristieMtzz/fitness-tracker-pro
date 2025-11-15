import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Clock, Zap } from "lucide-react";

interface WorkoutHistoryProps {
  workouts: any[];
  isLoading: boolean;
}

export default function WorkoutHistory({ workouts, isLoading }: WorkoutHistoryProps) {
  if (isLoading) {
    return (
      <Card className="bg-gray-900 border-yellow-600/30">
        <CardHeader>
          <CardTitle className="text-yellow-500">HISTORIAL DE ENTRENAMIENTOS</CardTitle>
          <CardDescription>Cargando...</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  if (!workouts || workouts.length === 0) {
    return (
      <Card className="bg-gray-900 border-yellow-600/30">
        <CardHeader>
          <CardTitle className="text-yellow-500">HISTORIAL DE ENTRENAMIENTOS</CardTitle>
          <CardDescription>No hay entrenamientos registrados aún</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-gray-400">Comienza registrando tu primer entrenamiento arriba.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gray-900 border-yellow-600/30">
      <CardHeader>
        <CardTitle className="text-yellow-500">HISTORIAL DE ENTRENAMIENTOS</CardTitle>
        <CardDescription>{workouts.length} entrenamientos registrados</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {workouts.map((workout) => (
            <div
              key={workout.id}
              className="p-4 bg-black rounded-lg border border-yellow-600/20 hover:border-yellow-600/50 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold text-yellow-500 text-lg">{workout.dayName}</h3>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-400">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(workout.date).toLocaleDateString("es-MX", {
                        weekday: "short",
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                    {workout.duration && (
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {workout.duration} min
                      </div>
                    )}
                    {workout.totalVolume && (
                      <div className="flex items-center gap-1">
                        <Zap className="w-4 h-4" />
                        {workout.totalVolume.toFixed(0)} kg
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {workout.notes && (
                <div className="mt-3 p-2 bg-gray-800 rounded border-l-2 border-yellow-600/50">
                  <p className="text-sm text-gray-300">{workout.notes}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
