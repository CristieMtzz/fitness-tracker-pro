import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { CheckCircle, AlertCircle } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function AssignRoutine() {
  const [selectedClient, setSelectedClient] = useState<string>("");
  const [selectedRoutine, setSelectedRoutine] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  // Fetch trainer's clients and routines
  const { data: clients, isLoading: clientsLoading } = trpc.trainerRoutines.getMyClients.useQuery();
  const { data: routines, isLoading: routinesLoading } = trpc.trainerRoutines.getMyRoutines.useQuery();

  const assignRoutine = trpc.trainerRoutines.assignRoutineToClient.useMutation();
  const utils = trpc.useUtils();

  const handleAssign = async () => {
    if (!selectedClient || !selectedRoutine) {
      toast.error("Por favor selecciona un cliente y una rutina");
      return;
    }

    setIsLoading(true);
    try {
      await assignRoutine.mutateAsync({
        clientId: parseInt(selectedClient),
        routineId: parseInt(selectedRoutine),
      });

      toast.success("Rutina asignada exitosamente");
      setSelectedClient("");
      setSelectedRoutine("");

      // Refetch data
      await utils.trainerRoutines.getMyClients.invalidate();
    } catch (error) {
      toast.error("Error al asignar la rutina");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="bg-gray-900 border-yellow-600/30">
      <CardHeader>
        <CardTitle className="text-yellow-500 flex items-center gap-2">
          <CheckCircle className="w-5 h-5" />
          ASIGNAR RUTINA A CLIENTE
        </CardTitle>
        <CardDescription>Selecciona un cliente y una rutina para asignar</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Select Client */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Seleccionar Cliente
          </label>
          <Select value={selectedClient} onValueChange={setSelectedClient}>
            <SelectTrigger className="bg-black border-yellow-600/30 text-white">
              <SelectValue placeholder="Elige un cliente..." />
            </SelectTrigger>
            <SelectContent className="bg-gray-900 border-yellow-600/30">
              {clientsLoading ? (
                <SelectItem value="loading" disabled>
                  Cargando clientes...
                </SelectItem>
              ) : clients && clients.length > 0 ? (
                clients.map((client) => (
                  <SelectItem key={client.id} value={client.id.toString()}>
                    Cliente #{client.id}
                  </SelectItem>
                ))
              ) : (
                <SelectItem value="none" disabled>
                  No hay clientes disponibles
                </SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>

        {/* Select Routine */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Seleccionar Rutina
          </label>
          <Select value={selectedRoutine} onValueChange={setSelectedRoutine}>
            <SelectTrigger className="bg-black border-yellow-600/30 text-white">
              <SelectValue placeholder="Elige una rutina..." />
            </SelectTrigger>
            <SelectContent className="bg-gray-900 border-yellow-600/30">
              {routinesLoading ? (
                <SelectItem value="loading" disabled>
                  Cargando rutinas...
                </SelectItem>
              ) : routines && routines.length > 0 ? (
                routines.map((routine) => (
                  <SelectItem key={routine.id} value={routine.id.toString()}>
                    {routine.name}
                  </SelectItem>
                ))
              ) : (
                <SelectItem value="none" disabled>
                  No hay rutinas disponibles
                </SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>

        {/* Assign Button */}
        <Button
          onClick={handleAssign}
          disabled={isLoading || !selectedClient || !selectedRoutine}
          className="w-full bg-yellow-600 hover:bg-yellow-700 text-black font-bold"
        >
          {isLoading ? "Asignando..." : "ASIGNAR RUTINA"}
        </Button>

        {/* Info Message */}
        <div className="p-3 bg-yellow-600/10 border border-yellow-600/30 rounded flex gap-2">
          <AlertCircle className="w-5 h-5 text-yellow-500 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-gray-300">
            Al asignar una nueva rutina, la anterior será desactivada automáticamente.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
