import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Plus, Trash2, Save } from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

interface RoutineExercise {
  exerciseId: number;
  exerciseName: string;
  muscleGroup: string;
  sets: number;
  suggestedReps?: string;
  notes?: string;
  orderIndex: number;
}

interface RoutineDay {
  dayNumber: number;
  name: string;
  exercises: RoutineExercise[];
}

export default function CreateRoutine() {
  const [, navigate] = useLocation();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [days, setDays] = useState<RoutineDay[]>([
    { dayNumber: 1, name: "Día 1", exercises: [] },
  ]);
  const [currentDayIndex, setCurrentDayIndex] = useState(0);

  const { data: exercises } = trpc.exercises.list.useQuery();
  const createRoutine = trpc.routines.create.useMutation({
    onSuccess: () => {
      toast.success("¡Rutina creada exitosamente!");
      navigate("/trainer/routines");
    },
    onError: (error) => {
      toast.error("Error al crear rutina: " + error.message);
    },
  });

  const addDay = () => {
    setDays([
      ...days,
      {
        dayNumber: days.length + 1,
        name: `Día ${days.length + 1}`,
        exercises: [],
      },
    ]);
  };

  const removeDay = (index: number) => {
    if (days.length === 1) {
      toast.error("Debe haber al menos un día");
      return;
    }
    const newDays = days.filter((_, i) => i !== index);
    setDays(newDays.map((day, i) => ({ ...day, dayNumber: i + 1 })));
    if (currentDayIndex >= newDays.length) {
      setCurrentDayIndex(newDays.length - 1);
    }
  };

  const updateDayName = (index: number, name: string) => {
    const newDays = [...days];
    newDays[index].name = name;
    setDays(newDays);
  };

  const addExercise = (exerciseId: number) => {
    const exercise = exercises?.find(e => e.id === exerciseId);
    if (!exercise) return;

    const newDays = [...days];
    const currentDay = newDays[currentDayIndex];
    
    currentDay.exercises.push({
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      muscleGroup: exercise.muscleGroup,
      sets: 3,
      suggestedReps: "8-12",
      orderIndex: currentDay.exercises.length,
    });

    setDays(newDays);
  };

  const removeExercise = (dayIndex: number, exerciseIndex: number) => {
    const newDays = [...days];
    newDays[dayIndex].exercises = newDays[dayIndex].exercises
      .filter((_, i) => i !== exerciseIndex)
      .map((ex, i) => ({ ...ex, orderIndex: i }));
    setDays(newDays);
  };

  const updateExercise = (dayIndex: number, exerciseIndex: number, field: keyof RoutineExercise, value: any) => {
    const newDays = [...days];
    newDays[dayIndex].exercises[exerciseIndex] = {
      ...newDays[dayIndex].exercises[exerciseIndex],
      [field]: value,
    };
    setDays(newDays);
  };

  const handleSubmit = () => {
    if (!name.trim()) {
      toast.error("Ingresa un nombre para la rutina");
      return;
    }

    const hasEmptyDay = days.some(day => day.exercises.length === 0);
    if (hasEmptyDay) {
      toast.error("Todos los días deben tener al menos un ejercicio");
      return;
    }

    createRoutine.mutate({
      name,
      description,
      days: days.map(day => ({
        dayNumber: day.dayNumber,
        name: day.name,
        exercises: day.exercises.map(ex => ({
          exerciseId: ex.exerciseId,
          sets: ex.sets,
          suggestedReps: ex.suggestedReps,
          notes: ex.notes,
          orderIndex: ex.orderIndex,
        })),
      })),
    });
  };

  const currentDay = days[currentDayIndex];
  const usedExerciseIds = currentDay.exercises.map(ex => ex.exerciseId);
  const availableExercises = exercises?.filter(ex => !usedExerciseIds.includes(ex.id)) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <div className="bg-white border-b">
        <div className="container py-6">
          <Link href="/trainer/dashboard">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Crear Nueva Rutina</h1>
        </div>
      </div>

      <div className="container py-8 max-w-6xl">
        {/* Routine Info */}
        <Card className="p-6 mb-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Nombre de la Rutina *</label>
              <Input
                placeholder="Ej: Rutina Glúteo y Femoral - 4 días"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Descripción</label>
              <Textarea
                placeholder="Objetivos, nivel, consideraciones..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>
          </div>
        </Card>

        {/* Days Tabs */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-4">
            <h2 className="text-xl font-semibold">Días de Entrenamiento</h2>
            <Button onClick={addDay} size="sm" variant="outline">
              <Plus className="w-4 h-4 mr-2" />
              Agregar Día
            </Button>
          </div>
          
          <div className="flex gap-2 overflow-x-auto pb-2">
            {days.map((day, index) => (
              <div key={index} className="flex gap-2 items-center">
                <Button
                  variant={currentDayIndex === index ? "default" : "outline"}
                  onClick={() => setCurrentDayIndex(index)}
                  className="whitespace-nowrap"
                >
                  Día {day.dayNumber}
                </Button>
                {days.length > 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeDay(index)}
                    className="text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Current Day */}
        <Card className="p-6 mb-6">
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Nombre del Día</label>
            <Input
              placeholder="Ej: Glúteo y Femoral"
              value={currentDay.name}
              onChange={(e) => updateDayName(currentDayIndex, e.target.value)}
            />
          </div>

          <h3 className="font-semibold mb-4">Ejercicios ({currentDay.exercises.length})</h3>

          {/* Exercises List */}
          <div className="space-y-4 mb-4">
            {currentDay.exercises.map((ex, exIndex) => (
              <div key={exIndex} className="border rounded-lg p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3 flex-1">
                    <span className="text-sm font-semibold text-purple-600 bg-purple-100 px-2 py-1 rounded">
                      #{exIndex + 1}
                    </span>
                    <div>
                      <h4 className="font-semibold">{ex.exerciseName}</h4>
                      <Badge variant="secondary" className="mt-1">{ex.muscleGroup}</Badge>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeExercise(currentDayIndex, exIndex)}
                    className="text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">Series</label>
                    <Input
                      type="number"
                      min="1"
                      value={ex.sets}
                      onChange={(e) => updateExercise(currentDayIndex, exIndex, "sets", parseInt(e.target.value) || 1)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Reps Sugeridas</label>
                    <Input
                      placeholder="8-12"
                      value={ex.suggestedReps || ""}
                      onChange={(e) => updateExercise(currentDayIndex, exIndex, "suggestedReps", e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">Notas</label>
                    <Input
                      placeholder="Técnica, tempo..."
                      value={ex.notes || ""}
                      onChange={(e) => updateExercise(currentDayIndex, exIndex, "notes", e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Add Exercise */}
          {availableExercises.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-3">Agregar Ejercicio</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {availableExercises.slice(0, 10).map(ex => (
                  <Button
                    key={ex.id}
                    variant="outline"
                    onClick={() => addExercise(ex.id)}
                    className="justify-start text-left"
                  >
                    <Plus className="w-4 h-4 mr-2 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="truncate">{ex.name}</div>
                      <div className="text-xs text-gray-500">{ex.muscleGroup}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Submit */}
        <div className="flex gap-4">
          <Button
            size="lg"
            onClick={handleSubmit}
            disabled={createRoutine.isPending}
            className="flex-1 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800"
          >
            <Save className="w-5 h-5 mr-2" />
            {createRoutine.isPending ? "Guardando..." : "Crear Rutina"}
          </Button>
        </div>
      </div>
    </div>
  );
}

