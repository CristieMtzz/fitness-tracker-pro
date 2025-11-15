import { useState, useEffect } from "react";
import { useLocation, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Trash2, ArrowLeft, Play } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface ExerciseInDay {
  exerciseId: number;
  orderIndex: number;
  sets: number;
  suggestedReps: string;
  notes: string;
  videoUrl: string;
  exerciseName?: string;
}

interface DayInRoutine {
  dayNumber: number;
  name: string;
  exercises: ExerciseInDay[];
}

export default function EditRoutinePage() {
  const [, navigate] = useLocation();
  const [match, params] = useRoute("/trainer/routines/:id/edit");
  const routineId = params?.id ? parseInt(params.id) : null;

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [days, setDays] = useState<DayInRoutine[]>([]);
  const [selectedExercise, setSelectedExercise] = useState<string>("");
  const [videoPreviewUrl, setVideoPreviewUrl] = useState("");

  const { data: routine, isLoading } = trpc.routines.getById.useQuery(
    { id: routineId! },
    { enabled: !!routineId }
  );

  const { data: exercises } = trpc.exercises.list.useQuery();

  const updateRoutineMutation = trpc.routines.update.useMutation({
    onSuccess: () => {
      toast.success("Rutina actualizada exitosamente");
      navigate("/trainer/routines");
    },
    onError: (error) => {
      toast.error("Error: " + error.message);
    },
  });

  useEffect(() => {
    if (routine) {
      setName(routine.name);
      setDescription(routine.description || "");
      const formattedDays = routine.days.map((day: any) => ({
        dayNumber: day.dayNumber,
        name: day.name,
        exercises: day.exercises.map((ex: any) => ({
          exerciseId: ex.exerciseId,
          orderIndex: ex.orderIndex,
          sets: ex.sets,
          suggestedReps: ex.suggestedReps || "",
          notes: ex.notes || "",
          videoUrl: ex.exercise?.videoUrl || "",
          exerciseName: ex.exercise?.name,
        })),
      }));
      setDays(formattedDays);
    }
  }, [routine]);

  const handleAddDay = () => {
    const newDay: DayInRoutine = {
      dayNumber: days.length + 1,
      name: `Día ${days.length + 1}`,
      exercises: [],
    };
    setDays([...days, newDay]);
  };

  const handleRemoveDay = (dayIndex: number) => {
    setDays(days.filter((_, i) => i !== dayIndex));
  };

  const handleAddExercise = (dayIndex: number) => {
    if (!selectedExercise) {
      toast.error("Selecciona un ejercicio");
      return;
    }

    const exercise = exercises?.find((e) => e.id === parseInt(selectedExercise));
    if (!exercise) return;

    const newExercise: ExerciseInDay = {
      exerciseId: exercise.id,
      orderIndex: days[dayIndex].exercises.length,
      sets: 3,
      suggestedReps: "10",
      notes: "",
      videoUrl: exercise.videoUrl || "",
      exerciseName: exercise.name,
    };

    const newDays = [...days];
    newDays[dayIndex].exercises.push(newExercise);
    setDays(newDays);
    setSelectedExercise("");
  };

  const handleRemoveExercise = (dayIndex: number, exerciseIndex: number) => {
    const newDays = [...days];
    newDays[dayIndex].exercises.splice(exerciseIndex, 1);
    setDays(newDays);
  };

  const handleExerciseChange = (
    dayIndex: number,
    exerciseIndex: number,
    field: string,
    value: any
  ) => {
    const newDays = [...days];
    (newDays[dayIndex].exercises[exerciseIndex] as any)[field] = value;
    setDays(newDays);
  };

  const handleDayNameChange = (dayIndex: number, newName: string) => {
    const newDays = [...days];
    newDays[dayIndex].name = newName;
    setDays(newDays);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      toast.error("El nombre de la rutina es requerido");
      return;
    }

    if (days.length === 0) {
      toast.error("Agrega al menos un día a la rutina");
      return;
    }

    const formattedDays = days.map((day) => ({
      dayNumber: day.dayNumber,
      name: day.name,
      exercises: day.exercises.map((ex) => ({
        exerciseId: ex.exerciseId,
        orderIndex: ex.orderIndex,
        sets: ex.sets,
        suggestedReps: ex.suggestedReps,
        notes: ex.notes,
        videoUrl: ex.videoUrl,
      })),
    }));

    updateRoutineMutation.mutate({
      id: routineId!,
      name,
      description,
      days: formattedDays,
    });
  };

  if (!match || !routineId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
        <div className="max-w-4xl mx-auto">
          <Button
            variant="ghost"
            onClick={() => navigate("/trainer/routines")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
          <p className="text-gray-600">Rutina no encontrada</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
        <div className="max-w-4xl mx-auto">
          <p className="text-gray-600">Cargando rutina...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
      <div className="max-w-4xl mx-auto">
        <Button
          variant="ghost"
          onClick={() => navigate("/trainer/routines")}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver a Mis Rutinas
        </Button>

        <div className="space-y-6">
          {/* Información Básica */}
          <Card>
            <CardHeader>
              <CardTitle>Información Básica</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium">Nombre de la Rutina</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej: PPL Hipertrofia, Full Body Principiante"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Descripción (opcional)</label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe los objetivos y características de esta rutina"
                />
              </div>
            </CardContent>
          </Card>

          {/* Días y Ejercicios */}
          <div className="space-y-4">
            {days.map((day, dayIndex) => (
              <Card key={dayIndex}>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div className="flex-1">
                    <Input
                      value={day.name}
                      onChange={(e) => handleDayNameChange(dayIndex, e.target.value)}
                      className="text-lg font-semibold"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveDay(dayIndex)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {day.exercises.length === 0 ? (
                    <p className="text-gray-500 text-sm">No hay ejercicios en este día</p>
                  ) : (
                    <div className="space-y-3">
                      {day.exercises.map((exercise, exerciseIndex) => (
                        <div
                          key={exerciseIndex}
                          className="border rounded-lg p-4 space-y-3"
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium">{exercise.exerciseName}</p>
                              {exercise.videoUrl && (
                                <a
                                  href={exercise.videoUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm text-purple-600 hover:underline flex items-center gap-1"
                                >
                                  <Play className="w-3 h-3" />
                                  Ver Video
                                </a>
                              )}
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                handleRemoveExercise(dayIndex, exerciseIndex)
                              }
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <label className="text-xs font-medium">Series</label>
                              <Input
                                type="number"
                                value={exercise.sets}
                                onChange={(e) =>
                                  handleExerciseChange(
                                    dayIndex,
                                    exerciseIndex,
                                    "sets",
                                    parseInt(e.target.value)
                                  )
                                }
                                min="1"
                              />
                            </div>
                            <div>
                              <label className="text-xs font-medium">Repeticiones</label>
                              <Input
                                value={exercise.suggestedReps}
                                onChange={(e) =>
                                  handleExerciseChange(
                                    dayIndex,
                                    exerciseIndex,
                                    "suggestedReps",
                                    e.target.value
                                  )
                                }
                                placeholder="10"
                              />
                            </div>
                            <div>
                              <label className="text-xs font-medium">Video URL</label>
                              <Input
                                value={exercise.videoUrl}
                                onChange={(e) =>
                                  handleExerciseChange(
                                    dayIndex,
                                    exerciseIndex,
                                    "videoUrl",
                                    e.target.value
                                  )
                                }
                                placeholder="https://youtube.com/..."
                              />
                            </div>
                          </div>

                          <div>
                            <label className="text-xs font-medium">Notas (opcional)</label>
                            <Textarea
                              value={exercise.notes}
                              onChange={(e) =>
                                handleExerciseChange(
                                  dayIndex,
                                  exerciseIndex,
                                  "notes",
                                  e.target.value
                                )
                              }
                              placeholder="Indicaciones especiales, tiempo de descanso, etc."
                              className="text-sm"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Agregar Ejercicio */}
                  <div className="border-t pt-4 space-y-2">
                    <Select value={selectedExercise} onValueChange={setSelectedExercise}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecciona un ejercicio para agregar" />
                      </SelectTrigger>
                      <SelectContent>
                        {exercises?.map((exercise) => (
                          <SelectItem key={exercise.id} value={exercise.id.toString()}>
                            {exercise.name} ({exercise.muscleGroup})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      onClick={() => handleAddExercise(dayIndex)}
                      variant="outline"
                      className="w-full"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Agregar Ejercicio
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Agregar Día */}
          <Button
            onClick={handleAddDay}
            variant="outline"
            className="w-full"
            size="lg"
          >
            <Plus className="w-4 h-4 mr-2" />
            Agregar Día
          </Button>

          {/* Guardar */}
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => navigate("/trainer/routines")}
              className="flex-1"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              disabled={updateRoutineMutation.isPending}
              className="flex-1 bg-gradient-to-r from-purple-600 to-purple-700"
            >
              Guardar Cambios
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

