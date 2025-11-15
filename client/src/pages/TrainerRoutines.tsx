import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Link, useLocation } from "wouter";
import { Plus, Users, Calendar, ArrowLeft, Trash2, Edit, AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function TrainerRoutines() {
  const [, navigate] = useLocation();
  const [selectedRoutineId, setSelectedRoutineId] = useState<number | null>(null);
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editName, setEditName] = useState("");
  const [editDescription, setEditDescription] = useState("");

  const { data: routines, isLoading, refetch } = trpc.routines.list.useQuery();
  const { data: clients } = trpc.trainer.getClients.useQuery();
  
  const assignRoutine = trpc.routines.assign.useMutation({
    onSuccess: () => {
      toast.success("Rutina asignada exitosamente");
      setIsAssignDialogOpen(false);
      setSelectedClientId("");
    },
    onError: (error) => {
      toast.error("Error: " + error.message);
    }
  });

  const updateRoutine = trpc.routines.update.useMutation({
    onSuccess: () => {
      toast.success("Rutina actualizada exitosamente");
      setIsEditDialogOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error("Error: " + error.message);
    }
  });

  const deleteRoutine = trpc.routines.delete.useMutation({
    onSuccess: () => {
      toast.success("Rutina eliminada exitosamente");
      setIsDeleteDialogOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error("Error: " + error.message);
    }
  });

  const handleAssign = () => {
    if (!selectedRoutineId || !selectedClientId) {
      toast.error("Selecciona un cliente");
      return;
    }

    assignRoutine.mutate({
      routineId: selectedRoutineId,
      clientId: parseInt(selectedClientId)
    });
  };

  const handleEditOpen = (routine: any) => {
    setSelectedRoutineId(routine.id);
    setEditName(routine.name);
    setEditDescription(routine.description || "");
    setIsEditDialogOpen(true);
  };

  const handleEditSave = () => {
    if (!selectedRoutineId) return;
    updateRoutine.mutate({
      id: selectedRoutineId,
      name: editName || undefined,
      description: editDescription || undefined
    });
  };

  const handleDeleteOpen = (routineId: number) => {
    setSelectedRoutineId(routineId);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (!selectedRoutineId) return;
    deleteRoutine.mutate({ id: selectedRoutineId });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
        <div className="max-w-6xl mx-auto">
          <Skeleton className="h-12 w-64 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Button
              variant="ghost"
              onClick={() => navigate("/trainer/dashboard")}
              className="mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver al Panel
            </Button>
            <h1 className="text-4xl font-bold text-gray-900">Mis Rutinas</h1>
            <p className="text-gray-600 mt-2">Gestiona y asigna rutinas a tus clientes</p>
          </div>
          <Link href="/trainer/routines/new">
            <Button size="lg" className="bg-gradient-to-r from-purple-600 to-purple-700">
              <Plus className="w-5 h-5 mr-2" />
              Nueva Rutina
            </Button>
          </Link>
        </div>

        {routines && routines.length === 0 ? (
          <Card className="p-12 text-center">
            <Calendar className="w-16 h-16 mx-auto text-gray-400 mb-4" />
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">No tienes rutinas aún</h2>
            <p className="text-gray-600 mb-6">
              Crea tu primera rutina para comenzar a asignarla a tus clientes
            </p>
            <Link href="/trainer/routines/new">
              <Button size="lg" className="bg-gradient-to-r from-purple-600 to-purple-700">
                <Plus className="w-5 h-5 mr-2" />
                Crear Primera Rutina
              </Button>
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {routines?.map(routine => (
              <Card key={routine.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{routine.name}</span>
                  </CardTitle>
                  {routine.description && (
                    <CardDescription>{routine.description}</CardDescription>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="w-4 h-4 mr-2" />
                    {new Date(routine.createdAt).toLocaleDateString('es-ES')}
                  </div>

                  <Dialog
                    open={isAssignDialogOpen && selectedRoutineId === routine.id}
                    onOpenChange={(open) => {
                      setIsAssignDialogOpen(open);
                      if (open) setSelectedRoutineId(routine.id);
                    }}
                  >
                    <DialogTrigger asChild>
                      <Button className="w-full" variant="outline">
                        <Users className="w-4 h-4 mr-2" />
                        Asignar a Cliente
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Asignar Rutina</DialogTitle>
                        <DialogDescription>
                          Selecciona el cliente al que deseas asignar "{routine.name}"
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 mt-4">
                        <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona un cliente" />
                          </SelectTrigger>
                          <SelectContent>
                            {clients?.map(client => (
                              <SelectItem key={client.id} value={client.id.toString()}>
                                {client.user?.name || client.user?.email || "Cliente"}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <Button
                          className="w-full"
                          onClick={handleAssign}
                          disabled={assignRoutine.isPending}
                        >
                          Asignar Rutina
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <div className="flex flex-col gap-2">
                    <Link href={`/trainer/routines/${routine.id}/edit`}>
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Editar Contenido
                      </Button>
                    </Link>

                    <div className="flex gap-2">
                      <Dialog open={isEditDialogOpen && selectedRoutineId === routine.id} onOpenChange={setIsEditDialogOpen}>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1"
                            onClick={() => handleEditOpen(routine)}
                          >
                            <Edit className="w-4 h-4 mr-2" />
                            Editar Info
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Editar Rutina</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 mt-4">
                            <div>
                              <label className="text-sm font-medium">Nombre</label>
                              <Input
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                placeholder="Nombre de la rutina"
                              />
                            </div>
                            <div>
                              <label className="text-sm font-medium">Descripción</label>
                              <Textarea
                                value={editDescription}
                                onChange={(e) => setEditDescription(e.target.value)}
                                placeholder="Descripción (opcional)"
                              />
                            </div>
                            <Button
                              className="w-full"
                              onClick={handleEditSave}
                              disabled={updateRoutine.isPending}
                            >
                              Guardar Cambios
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Dialog open={isDeleteDialogOpen && selectedRoutineId === routine.id} onOpenChange={setIsDeleteDialogOpen}>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="flex-1 text-red-600 hover:text-red-700"
                            onClick={() => handleDeleteOpen(routine.id)}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Eliminar
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                              <AlertCircle className="w-5 h-5 text-red-600" />
                              Confirmar Eliminación
                            </DialogTitle>
                          </DialogHeader>
                          <p className="text-sm text-gray-600">
                            ¿Estás seguro de que deseas eliminar la rutina "{routine.name}"? Esta acción no se puede deshacer.
                          </p>
                          <div className="flex gap-2 mt-6">
                            <Button
                              variant="outline"
                              onClick={() => setIsDeleteDialogOpen(false)}
                              className="flex-1"
                            >
                              Cancelar
                            </Button>
                            <Button
                              variant="destructive"
                              onClick={handleDeleteConfirm}
                              disabled={deleteRoutine.isPending}
                              className="flex-1"
                            >
                              Eliminar
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

