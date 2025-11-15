import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Trash2, Save, Video } from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

interface WorkoutSet {
  setNumber: number;
  weight: number;
  reps: number;
  rpe?: number;
  notes?: string;
}

interface WorkoutExercise {
  exerciseId: number;
  exerciseName: string;
  muscleGroup: string;
  videoUrl?: string;
  orderIndex: number;
  sets: WorkoutSet[];
}

export default function WorkoutLogger() {
  const [, navigate] = useLocation();
  const [dayName, setDayName] = useState("");
  const [notes, setNotes] = useState("");
  const [duration, setDuration] = useState<number | undefined>();
  const [exercises, setExercises] = useState<WorkoutExercise[]>([]);
  const [selectedExercises, setSelectedExercises] = useState<number[]>([]);

  const { data: routine, isLoading: routineLoading } = trpc.routines.getActive.useQuery();
  const { data: allExercises, isLoading: exercisesLoading } = trpc.exercises.list.useQuery();
  const createWorkout = trpc.workouts.create.useMutation({
    onSuccess: () => {
      toast.success("¡Entrenamiento registrado exitosamente!");
      navigate("/dashboard");
    },
    onError: (error) => {
      toast.error("Error al registrar entrenamiento: " + error.message);
    },
  });

  const addExercise = (exerciseId: number) => {
    const exercise = allExercises?.find(e => e.id === exerciseId);
    if (!exercise) return;

    const newExercise: WorkoutExercise = {
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      muscleGroup: exercise.muscleGroup,
      videoUrl: exercise.videoUrl || undefined,
      orderIndex: exercises.length,
      sets: [{ setNumber: 1, weight: 0, reps: 0 }],
    };

    setExercises([...exercises, newExercise]);
    setSelectedExercises([...selectedExercises, exerciseId]);
  };

  const removeExercise = (index: number) => {
    const newExercises = exercises.filter((_, i) => i !== index);
    setExercises(newExercises.map((ex, i) => ({ ...ex, orderIndex: i })));
    setSelectedExercises(selectedExercises.filter((_, i) => i !== index));
  };

  const addSet = (exerciseIndex: number) => {
    const newExercises = [...exercises];
    const exercise = newExercises[exerciseIndex];
    exercise.sets.push({
      setNumber: exercise.sets.length + 1,
      weight: exercise.sets[exercise.sets.length - 1]?.weight || 0,
      reps: exercise.sets[exercise.sets.length - 1]?.reps || 0,
    });
    setExercises(newExercises);
  };

  const removeSet = (exerciseIndex: number, setIndex: number) => {
    const newExercises = [...exercises];
    newExercises[exerciseIndex].sets = newExercises[exerciseIndex].sets
      .filter((_, i) => i !== setIndex)
      .map((set, i) => ({ ...set, setNumber: i + 1 }));
    setExercises(newExercises);
  };

  const updateSet = (exerciseIndex: number, setIndex: number, field: keyof WorkoutSet, value: any) => {
    const newExercises = [...exercises];
    newExercises[exerciseIndex].sets[setIndex] = {
      ...newExercises[exerciseIndex].sets[setIndex],
      [field]: value,
    };
    setExercises(newExercises);
  };

  const handleSubmit = () => {
    if (exercises.length === 0) {
      toast.error("Agrega al menos un ejercicio");
      return;
    }

    const hasInvalidSets = exercises.some(ex =>
      ex.sets.some(set => set.weight <= 0 || set.reps <= 0)
    );

    if (hasInvalidSets) {
      toast.error("Completa todos los campos de peso y repeticiones");
      return;
    }

    createWorkout.mutate({
      dayName,
      notes,
      duration,
      exercises: exercises.map(ex => ({
        exerciseId: ex.exerciseId,
        orderIndex: ex.orderIndex,
        sets: ex.sets,
      })),
    });
  };

  if (routineLoading || exercisesLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
        <div className="container py-8">
          <Skeleton className="h-12 w-64 mb-8" />
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-48 rounded-lg" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const availableExercises = allExercises?.filter(ex => !selectedExercises.includes(ex.id)) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <div className="bg-white border-b">
        <div className="container py-6">
          <Link href="/dashboard">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Registrar Entrenamiento</h1>
        </div>
      </div>

      <div className="container py-8 max-w-4xl">
        {/* Workout Info */}
        <Card className="p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium mb-2">Nombre del Día</label>
              <Input
                placeholder="Ej: Día 1 - Glúteo y Femoral"
                value={dayName}
                onChange={(e) => setDayName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Duración (minutos)</label>
              <Input
                type="number"
                placeholder="60"
                value={duration || ""}
                onChange={(e) => setDuration(e.target.value ? parseInt(e.target.value) : undefined)}
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Notas Generales</label>
            <Textarea
              placeholder="Sensaciones, ajustes, observaciones..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
            />
          </div>
        </Card>

        {/* Exercises */}
        {exercises.map((exercise, exIndex) => (
          <Card key={exIndex} className="p-6 mb-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-sm font-semibold text-purple-600 bg-purple-100 px-2 py-1 rounded">
                    #{exIndex + 1}
                  </span>
                  <h3 className="text-lg font-semibold">{exercise.exerciseName}</h3>
                </div>
                <div className="flex gap-2">
                  <Badge variant="secondary">{exercise.muscleGroup}</Badge>
                  {exercise.videoUrl && (
                    <a href={exercise.videoUrl} target="_blank" rel="noopener noreferrer">
                      <Badge variant="outline" className="cursor-pointer hover:bg-red-50">
                        <Video className="w-3 h-3 mr-1" />
                        Video
                      </Badge>
                    </a>
                  )}
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeExercise(exIndex)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            {/* Sets */}
            <div className="space-y-3">
              {exercise.sets.map((set, setIndex) => (
                <div key={setIndex} className="flex items-center gap-3">
                  <span className="text-sm font-medium w-16">Serie {set.setNumber}</span>
                  <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div>
                      <Input
                        type="number"
                        placeholder="Peso (kg)"
                        value={set.weight || ""}
                        onChange={(e) => updateSet(exIndex, setIndex, "weight", parseFloat(e.target.value) || 0)}
                      />
                    </div>
                    <div>
                      <Input
                        type="number"
                        placeholder="Reps"
                        value={set.reps || ""}
                        onChange={(e) => updateSet(exIndex, setIndex, "reps", parseInt(e.target.value) || 0)}
                      />
                    </div>
                    <div>
                      <Input
                        type="number"
                        step="0.5"
                        placeholder="RPE (1-10)"
                        value={set.rpe || ""}
                        onChange={(e) => updateSet(exIndex, setIndex, "rpe", parseFloat(e.target.value) || undefined)}
                      />
                    </div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Notas"
                        value={set.notes || ""}
                        onChange={(e) => updateSet(exIndex, setIndex, "notes", e.target.value)}
                        className="flex-1"
                      />
                      {exercise.sets.length > 1 && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeSet(exIndex, setIndex)}
                          className="text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => addSet(exIndex)}
              className="mt-3"
            >
              <Plus className="w-4 h-4 mr-2" />
              Agregar Serie
            </Button>
          </Card>
        ))}

        {/* Add Exercise */}
        {availableExercises.length > 0 && (
          <Card className="p-6 mb-6">
            <h3 className="font-semibold mb-3">Agregar Ejercicio</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {availableExercises.slice(0, 10).map(ex => (
                <Button
                  key={ex.id}
                  variant="outline"
                  onClick={() => addExercise(ex.id)}
                  className="justify-start"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {ex.name}
                </Button>
              ))}
            </div>
          </Card>
        )}

        {/* Submit */}
        <div className="flex gap-4">
          <Button
            size="lg"
            onClick={handleSubmit}
            disabled={createWorkout.isPending}
            className="flex-1 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800"
          >
            <Save className="w-5 h-5 mr-2" />
            {createWorkout.isPending ? "Guardando..." : "Guardar Entrenamiento"}
          </Button>
        </div>
      </div>
    </div>
  );
}

