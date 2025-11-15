import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Plus, Trash2, Save } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function RoutineBuilder() {
  const [routineName, setRoutineName] = useState("");
  const [routineDescription, setRoutineDescription] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const createRoutine = trpc.trainerRoutines.createRoutine.useMutation();
  const utils = trpc.useUtils();

  const handleCreateRoutine = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!routineName.trim()) {
      toast.error("Por favor ingresa el nombre de la rutina");
      return;
    }

    setIsLoading(true);
    try {
      await createRoutine.mutateAsync({
        name: routineName,
        description: routineDescription || undefined,
      });

      toast.success("Rutina creada exitosamente");
      setRoutineName("");
      setRoutineDescription("");
      setShowForm(false);

      // Refetch routines
      await utils.trainerRoutines.getMyRoutines.invalidate();
    } catch (error) {
      toast.error("Error al crear la rutina");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch trainer's routines
  const { data: routines, isLoading: routinesLoading } = trpc.trainerRoutines.getMyRoutines.useQuery();

  return (
    <div className="space-y-6">
      {/* Create Routine Form */}
      <Card className="bg-gray-900 border-yellow-600/30">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-yellow-500 flex items-center gap-2">
              <Plus className="w-5 h-5" />
              CREAR NUEVA RUTINA
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowForm(!showForm)}
              className="border-yellow-600/30 text-yellow-500 hover:bg-yellow-600/10"
            >
              {showForm ? "Cancelar" : "Nueva Rutina"}
            </Button>
          </div>
        </CardHeader>

        {showForm && (
          <CardContent>
            <form onSubmit={handleCreateRoutine} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Nombre de la Rutina
                </label>
                <Input
                  placeholder="Ej: Rutina de Fuerza - 4 Días"
                  value={routineName}
                  onChange={(e) => setRoutineName(e.target.value)}
                  className="bg-black border-yellow-600/30 text-white placeholder-gray-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Descripción
                </label>
                <Textarea
                  placeholder="Describe los objetivos y características de esta rutina..."
                  value={routineDescription}
                  onChange={(e) => setRoutineDescription(e.target.value)}
                  className="bg-black border-yellow-600/30 text-white placeholder-gray-500"
                  rows={3}
                />
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-yellow-600 hover:bg-yellow-700 text-black font-bold"
              >
                {isLoading ? "Creando..." : "CREAR RUTINA"}
              </Button>
            </form>
          </CardContent>
        )}
      </Card>

      {/* Routines List */}
      <Card className="bg-gray-900 border-yellow-600/30">
        <CardHeader>
          <CardTitle className="text-yellow-500">MIS RUTINAS</CardTitle>
          <CardDescription>
            {routinesLoading ? "Cargando..." : `${routines?.length || 0} rutinas creadas`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {routinesLoading ? (
            <p className="text-gray-400">Cargando rutinas...</p>
          ) : routines && routines.length > 0 ? (
            <div className="space-y-3">
              {routines.map((routine) => (
                <div
                  key={routine.id}
                  className="p-4 bg-black rounded-lg border border-yellow-600/20 hover:border-yellow-600/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-yellow-500 text-lg">{routine.name}</h3>
                      {routine.description && (
                        <p className="text-sm text-gray-400 mt-1">{routine.description}</p>
                      )}
                      <p className="text-xs text-gray-500 mt-2">
                        Creada el {new Date(routine.createdAt).toLocaleDateString("es-MX")}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-yellow-600/30 text-yellow-500 hover:bg-yellow-600/10"
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Editar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400">No hay rutinas creadas aún. Crea una nueva rutina arriba.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
