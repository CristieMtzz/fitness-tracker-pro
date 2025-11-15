import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Dumbbell, Zap } from "lucide-react";

export default function MyRoutine() {
  const [expandedDay, setExpandedDay] = useState<number | null>(null);

  // Fetch client's active routine
  const { data: routine, isLoading } = trpc.clientDashboard.getActiveRoutine.useQuery();

  if (isLoading) {
    return (
      <Card className="bg-gray-900 border-yellow-600/30">
        <CardHeader>
          <CardTitle className="text-yellow-500">MI RUTINA ASIGNADA</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-400">Cargando rutina...</p>
        </CardContent>
      </Card>
    );
  }

  if (!routine || !routine.routine) {
    return (
      <Card className="bg-gray-900 border-yellow-600/30">
        <CardHeader>
          <CardTitle className="text-yellow-500">MI RUTINA ASIGNADA</CardTitle>
          <CardDescription>Aún no tienes una rutina asignada</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-gray-400">
            Tu entrenador te asignará una rutina pronto. Mantente atento a las notificaciones.
          </p>
        </CardContent>
      </Card>
    );
  }

  const { routine: routineData, days } = routine;

  return (
    <Card className="bg-gray-900 border-yellow-600/30">
      <CardHeader>
        <CardTitle className="text-yellow-500 flex items-center gap-2">
          <Dumbbell className="w-5 h-5" />
          MI RUTINA ASIGNADA
        </CardTitle>
        <CardDescription>{routineData.name}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {routineData.description && (
          <p className="text-sm text-gray-400 p-3 bg-black rounded border border-yellow-600/20">
            {routineData.description}
          </p>
        )}

        {/* Days List */}
        <div className="space-y-3">
          {days && days.length > 0 ? (
                    days.map((day: any) => (
              <div
                key={day.id}
                className="border border-yellow-600/20 rounded-lg overflow-hidden"
              >
                <button
                  onClick={() => setExpandedDay(expandedDay === day.id ? null : day.id)}
                  className="w-full p-4 bg-black hover:bg-gray-900 transition-colors text-left flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-yellow-500" />
                    <div>
                      <h3 className="font-semibold text-yellow-500">{day.name}</h3>
                      <p className="text-xs text-gray-400">Día {day.dayNumber}</p>
                    </div>
                  </div>
                  <span className="text-yellow-500">
                    {expandedDay === day.id ? "▼" : "▶"}
                  </span>
                </button>

                {/* Exercises List */}
                {expandedDay === day.id && (
                  <div className="bg-gray-900 border-t border-yellow-600/20 p-4 space-y-3">
                    {day.exercises && day.exercises.length > 0 ? (
                      day.exercises.map((exercise: any, idx: number) => (
                        <div
                          key={exercise.id}
                          className="p-3 bg-black rounded border border-yellow-600/20"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <h4 className="font-semibold text-white">
                                {idx + 1}. {exercise.exercise?.name || "Ejercicio"}
                              </h4>
                              <p className="text-xs text-gray-500 mt-1">
                                {exercise.exercise?.muscleGroup}
                              </p>
                            </div>
                          </div>

                          {/* Sets and Reps */}
                          <div className="flex gap-4 text-sm">
                            <div className="flex items-center gap-1 text-yellow-500">
                              <Zap className="w-4 h-4" />
                              <span>{exercise.sets} series</span>
                            </div>
                            <div className="text-gray-400">
                              {exercise.suggestedReps} reps
                            </div>
                          </div>

                          {/* Notes */}
                          {exercise.notes && (
                            <p className="text-xs text-gray-400 mt-2 p-2 bg-gray-800 rounded">
                              {exercise.notes}
                            </p>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-400 text-sm">No hay ejercicios asignados para este día</p>
                    )}
                  </div>
                )}
              </div>
            ))
          ) : (
            <p className="text-gray-400">No hay días configurados en esta rutina</p>
          )}
        </div>

        {/* Info Box */}
        <div className="p-3 bg-yellow-600/10 border border-yellow-600/30 rounded">
          <p className="text-sm text-gray-300">
            Haz clic en cada día para ver los ejercicios asignados. Registra tus entrenamientos en la sección "Entrenamientos".
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
