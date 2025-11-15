import { useRoute, Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, TrendingUp, Award, Image as ImageIcon, Activity, Plus, Dumbbell } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { toast } from "sonner";
import { WeightChart } from "@/components/charts/WeightChart";
import { VolumeChart } from "@/components/charts/VolumeChart";

export default function ClientDetails() {
  const [, params] = useRoute("/trainer/clients/:id");
  const clientId = params?.id ? parseInt(params.id) : 0;
  const [selectedRoutineId, setSelectedRoutineId] = useState<string>("");
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);

  const { data: clientData, isLoading } = trpc.trainer.getClientDetails.useQuery(
    { clientId },
    { 
      enabled: clientId > 0,
      refetchInterval: 10000 // Refetch every 10 seconds for near real-time updates
    }
  );

  const { data: routines } = trpc.routines.list.useQuery();
  const utils = trpc.useUtils();
  
  const assignRoutine = trpc.trainerRoutines.assignRoutineToClient.useMutation({
    onSuccess: () => {
      toast.success("Rutina asignada exitosamente");
      setIsAssignDialogOpen(false);
      setSelectedRoutineId("");
      utils.trainer.getClientDetails.invalidate({ clientId });
    },
    onError: (error: any) => {
      toast.error("Error: " + error.message);
    }
  });

  const handleAssign = () => {
    if (!selectedRoutineId) {
      toast.error("Selecciona una rutina");
      return;
    }

    assignRoutine.mutate({
      routineId: parseInt(selectedRoutineId),
      clientId
    });
  };

  if (isLoading) {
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

  if (!clientData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
        <div className="container py-8">
          <Card className="p-12 text-center">
            <h2 className="text-2xl font-bold mb-2">Cliente no encontrado</h2>
            <Link href="/trainer/dashboard">
              <Button>Volver al Dashboard</Button>
            </Link>
          </Card>
        </div>
      </div>
    );
  }

  const { client, workouts, photos, measurements, records, stats, routine } = clientData;

  // Prepare weight chart data
  const weightData = measurements
    .filter(m => m.weight !== null)
    .map(m => ({ date: m.date, weight: m.weight }));

  // Prepare volume chart data
  const volumeData = workouts.map(w => ({ date: w.date, volume: w.totalVolume || 0 }));

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container py-6">
          <Link href="/trainer/dashboard">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Detalles del Cliente</h1>
              <p className="text-gray-600 mt-1">Seguimiento completo de progreso</p>
            </div>
            <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-purple-600 to-purple-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Asignar Rutina
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Asignar Rutina</DialogTitle>
                  <DialogDescription>
                    Selecciona la rutina que deseas asignar a este cliente
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <Select value={selectedRoutineId} onValueChange={setSelectedRoutineId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecciona una rutina" />
                    </SelectTrigger>
                    <SelectContent>
                      {routines?.map(routine => (
                        <SelectItem key={routine.id} value={routine.id.toString()}>
                          {routine.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {routines && routines.length === 0 && (
                    <p className="text-sm text-gray-500">
                      No tienes rutinas creadas. <Link href="/trainer/routines/new" className="text-purple-600 hover:underline">Crear una rutina</Link>
                    </p>
                  )}
                  <Button
                    className="w-full"
                    onClick={handleAssign}
                    disabled={assignRoutine.isPending || !selectedRoutineId}
                  >
                    Asignar Rutina
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium opacity-90">Entrenamientos</h3>
              <Activity className="w-6 h-6 opacity-80" />
            </div>
            <p className="text-3xl font-bold">{stats?.totalWorkouts || 0}</p>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-green-500 to-green-600 text-white">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium opacity-90">Volumen Total</h3>
              <TrendingUp className="w-6 h-6 opacity-80" />
            </div>
            <p className="text-3xl font-bold">{(stats?.totalVolume || 0).toLocaleString()} kg</p>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-purple-500 to-purple-600 text-white">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium opacity-90">Tiempo Total</h3>
              <Activity className="w-6 h-6 opacity-80" />
            </div>
            <p className="text-3xl font-bold">{Math.round((stats?.totalDuration || 0) / 60)}h</p>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-orange-500 to-orange-600 text-white">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium opacity-90">Peso Actual</h3>
              <TrendingUp className="w-6 h-6 opacity-80" />
            </div>
            <p className="text-3xl font-bold">
              {client.currentWeight ? `${client.currentWeight} kg` : '-'}
            </p>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="routine" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="routine">Rutina Asignada</TabsTrigger>
            <TabsTrigger value="workouts">Entrenamientos</TabsTrigger>
            <TabsTrigger value="progress">Progreso</TabsTrigger>
            <TabsTrigger value="photos">Fotos</TabsTrigger>
            <TabsTrigger value="records">Records</TabsTrigger>
          </TabsList>

          {/* Routine Tab */}
          <TabsContent value="routine" className="mt-6">
            {routine ? (
              <div>
                <Card className="p-6 mb-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">{routine.name}</h3>
                      {routine.description && (
                        <p className="text-gray-600 mt-2">{routine.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                      {routine.days.length} días
                    </Badge>
                  </div>
                </Card>

                {/* Days */}
                <div className="space-y-6">
                  {routine.days.map((day) => (
                    <Card key={day.id} className="p-6">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                          {day.dayNumber}
                        </div>
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900">{day.name}</h4>
                          <p className="text-sm text-gray-600">{day.exercises.length} ejercicios</p>
                        </div>
                      </div>

                      {/* Exercises */}
                      <div className="space-y-3 mt-4">
                        {day.exercises.map((ex, index) => (
                          <div key={ex.id} className="bg-gray-50 p-4 rounded-lg">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <span className="text-xs font-semibold text-purple-600 bg-purple-100 px-2 py-1 rounded">#{index + 1}</span>
                                  <h5 className="font-semibold text-gray-900">{ex.exercise?.name}</h5>
                                </div>
                                <div className="flex flex-wrap gap-2 mb-2">
                                  {ex.exercise?.muscleGroup && (
                                    <Badge variant="secondary" className="bg-blue-100 text-blue-700 text-xs">
                                      {ex.exercise.muscleGroup}
                                    </Badge>
                                  )}
                                  <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">
                                    {ex.sets} series
                                  </Badge>
                                  {ex.suggestedReps && (
                                    <Badge variant="secondary" className="bg-orange-100 text-orange-700 text-xs">
                                      {ex.suggestedReps} reps
                                    </Badge>
                                  )}
                                </div>
                                {ex.notes && (
                                  <p className="text-sm text-gray-600">{ex.notes}</p>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            ) : (
              <Card className="p-12 text-center">
                <Dumbbell className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No hay rutina asignada</h3>
                <p className="text-gray-600 mb-4">Asigna una rutina a este cliente para que pueda comenzar a entrenar</p>
                <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-gradient-to-r from-purple-600 to-purple-700">
                      <Plus className="w-4 h-4 mr-2" />
                      Asignar Rutina
                    </Button>
                  </DialogTrigger>
                </Dialog>
              </Card>
            )}
          </TabsContent>

          {/* Workouts Tab */}
          <TabsContent value="workouts" className="mt-6">
            {workouts.length > 0 ? (
              <div className="space-y-4">
                {workouts.map((workout) => (
                  <Card key={workout.id} className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-lg">{workout.dayName || 'Entrenamiento'}</h3>
                        <p className="text-sm text-gray-600">
                          {new Date(workout.date).toLocaleDateString('es-ES', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </p>
                      </div>
                      <div className="flex gap-3">
                        <Badge variant="secondary">
                          {workout.totalVolume?.toLocaleString()} kg
                        </Badge>
                        {workout.duration && (
                          <Badge variant="secondary">{workout.duration} min</Badge>
                        )}
                      </div>
                    </div>
                    {workout.notes && (
                      <p className="text-sm text-gray-700 mb-3">{workout.notes}</p>
                    )}
                    <Link href={`/trainer/workouts/${workout.id}`}>
                      <Button variant="outline" size="sm">Ver Detalles</Button>
                    </Link>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <p className="text-gray-600">No hay entrenamientos registrados</p>
              </Card>
            )}
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <WeightChart data={weightData} />
              <VolumeChart data={volumeData} />
            </div>

            {measurements.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-4">Medidas Corporales</h3>
                <div className="space-y-4">
                  {measurements.slice(0, 5).map((m) => (
                    <Card key={m.id} className="p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-semibold">
                          {new Date(m.date).toLocaleDateString('es-ES')}
                        </h4>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 text-sm">
                        {m.weight && <div><span className="text-gray-600">Peso:</span> <span className="font-semibold">{m.weight} kg</span></div>}
                        {m.waist && <div><span className="text-gray-600">Cintura:</span> <span className="font-semibold">{m.waist} cm</span></div>}
                        {m.hips && <div><span className="text-gray-600">Cadera:</span> <span className="font-semibold">{m.hips} cm</span></div>}
                        {m.chest && <div><span className="text-gray-600">Pecho:</span> <span className="font-semibold">{m.chest} cm</span></div>}
                        {m.arms && <div><span className="text-gray-600">Brazos:</span> <span className="font-semibold">{m.arms} cm</span></div>}
                        {m.thighs && <div><span className="text-gray-600">Piernas:</span> <span className="font-semibold">{m.thighs} cm</span></div>}
                      </div>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          {/* Photos Tab */}
          <TabsContent value="photos" className="mt-6">
            {photos.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {photos.map((photo) => (
                  <Card key={photo.id} className="overflow-hidden">
                    <img
                      src={photo.imageUrl}
                      alt="Progress"
                      className="w-full h-64 object-cover"
                    />
                    <div className="p-4">
                      <p className="text-sm text-gray-600 mb-2">
                        {new Date(photo.date).toLocaleDateString('es-ES')}
                      </p>
                      {photo.weight && (
                        <p className="font-semibold mb-2">{photo.weight} kg</p>
                      )}
                      {photo.notes && (
                        <p className="text-sm text-gray-700">{photo.notes}</p>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <ImageIcon className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600">No hay fotos de progreso</p>
              </Card>
            )}
          </TabsContent>

          {/* Records Tab */}
          <TabsContent value="records" className="mt-6">
            {records.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {records.map((record) => (
                  <Card key={record.id} className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Award className="w-6 h-6 text-yellow-600" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-2">{record.exerciseName}</h3>
                        <div className="flex gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Peso:</span>
                            <span className="font-semibold ml-1">{record.weight} kg</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Reps:</span>
                            <span className="font-semibold ml-1">{record.reps}</span>
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                          {new Date(record.date).toLocaleDateString('es-ES')}
                        </p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <Award className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p className="text-gray-600">No hay records personales</p>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

