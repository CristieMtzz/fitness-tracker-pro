import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Plus } from "lucide-react";

export default function WorkoutForm() {
  const [dayName, setDayName] = useState("");
  const [notes, setNotes] = useState("");
  const [duration, setDuration] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const createWorkout = trpc.clientDashboard.createWorkout.useMutation();
  const utils = trpc.useUtils();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!dayName.trim()) {
      toast.error("Por favor ingresa el nombre del entrenamiento");
      return;
    }

    setIsLoading(true);
    try {
      await createWorkout.mutateAsync({
        dayName,
        notes: notes || undefined,
        duration: duration ? parseInt(duration) : undefined,
      });

      toast.success("Entrenamiento creado exitosamente");
      setDayName("");
      setNotes("");
      setDuration("");
      
      // Refetch workouts
      await utils.clientDashboard.getWorkouts.invalidate();
      await utils.clientDashboard.getDashboardStats.invalidate();
    } catch (error) {
      toast.error("Error al crear el entrenamiento");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="bg-gray-900 border-yellow-600/30">
      <CardHeader>
        <CardTitle className="text-yellow-500 flex items-center gap-2">
          <Plus className="w-5 h-5" />
          REGISTRAR NUEVO ENTRENAMIENTO
        </CardTitle>
        <CardDescription>Crea un nuevo registro de entrenamiento</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Nombre del Entrenamiento
            </label>
            <Input
              placeholder="Ej: Día de Pecho"
              value={dayName}
              onChange={(e) => setDayName(e.target.value)}
              className="bg-black border-yellow-600/30 text-white placeholder-gray-500"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Duración (minutos)
              </label>
              <Input
                type="number"
                placeholder="45"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="bg-black border-yellow-600/30 text-white placeholder-gray-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Notas
            </label>
            <Textarea
              placeholder="Cómo te sentiste, observaciones, etc."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="bg-black border-yellow-600/30 text-white placeholder-gray-500"
              rows={3}
            />
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-yellow-600 hover:bg-yellow-700 text-black font-bold"
          >
            {isLoading ? "Creando..." : "CREAR ENTRENAMIENTO"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
