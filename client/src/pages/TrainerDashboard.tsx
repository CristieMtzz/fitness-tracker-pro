import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Plus, TrendingUp, Activity, Mail, LogOut, BarChart3 } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { WeightChart } from "@/components/charts/WeightChart";
import { VolumeChart } from "@/components/charts/VolumeChart";
import { StrengthProgressChart } from "@/components/charts/StrengthProgressChart";
import { MuscleDistributionChart } from "@/components/charts/MuscleDistributionChart";

export default function TrainerDashboard() {
  const { user } = useAuth();
  const logoutMutation = trpc.auth.logout.useMutation();
  const { data: clients, isLoading } = trpc.trainer.getClients.useQuery(undefined, {
    refetchInterval: 5000, // Refetch every 5 seconds for near real-time updates
    staleTime: 0, // Always consider data stale to fetch fresh from server
  });
  
  // Datos agregados de todos los clientes para gráficos
  const { data: aggregatedWeightData } = trpc.dashboard.getWeightChart.useQuery();
  const { data: aggregatedVolumeData } = trpc.dashboard.getVolumeChart.useQuery();
  const { data: aggregatedStrengthData } = trpc.dashboard.getStrengthProgress.useQuery();
  const { data: aggregatedMuscleData } = trpc.dashboard.getMuscleDistribution.useQuery();

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="bg-black border-b border-[#D4AF37]/20">
        <div className="container py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl">PANEL DEL ENTRENADOR</h1>
              <div className="h-0.5 w-24 bg-[#D4AF37] mt-4 mb-3"></div>
              <p className="text-gray-400 font-light">Gestiona a tus clientes y rutinas</p>
            </div>
          <div className="flex gap-4">
            <Link href="/trainer/invite">
              <Button className="btn-gold-outline">
                <Mail className="w-5 h-5 mr-2" />
                Invitar Cliente
              </Button>
            </Link>
            <Link href="/trainer/routines/new">
              <Button className="btn-gold">
                <Plus className="w-5 h-5 mr-2" />
                Nueva Rutina
              </Button>
            </Link>
            <Button
              className="btn-gold-outline"
              onClick={async () => {
                await logoutMutation.mutateAsync();
                window.location.replace("/");
              }}
            >
              <LogOut className="w-5 h-5 mr-2" />
              Cerrar Sesión
            </Button>
          </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div className="card-gold">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">Total Clientes</h3>
              <div className="icon-gold w-12 h-12">
                <Users className="w-6 h-6" />
              </div>
            </div>
            <p className="text-5xl font-bold text-[#D4AF37]">{clients?.length || 0}</p>
          </div>

          <div className="card-gold">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">Clientes Activos</h3>
              <div className="icon-gold w-12 h-12">
                <Activity className="w-6 h-6" />
              </div>
            </div>
            <p className="text-5xl font-bold text-[#D4AF37]">
              {clients?.filter(c => c.lastWorkout).length || 0}
            </p>
          </div>

          <div className="card-gold">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">Entrenamientos Hoy</h3>
              <div className="icon-gold w-12 h-12">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>
            <p className="text-5xl font-bold text-[#D4AF37]">
              {clients?.filter(c => {
                if (!c.lastWorkout) return false;
                const today = new Date().toDateString();
                const workoutDate = new Date(c.lastWorkout.date).toDateString();
                return today === workoutDate;
              }).length || 0}
            </p>
          </div>
        </div>

        {/* Clients List */}
        <div>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl">CLIENTES</h2>
              <div className="h-0.5 w-20 bg-[#D4AF37] mt-3"></div>
              <p className="text-sm text-gray-400 mt-2 font-light">
                {user?.role === 'admin' ? 'Todos los clientes de la plataforma' : 'Tus clientes asignados'}
              </p>
            </div>
          </div>
          
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-lg" />
              ))}
            </div>
          ) : clients && clients.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {clients.map((client) => (
                <Link key={client.id} href={`/trainer/clients/${client.id}`}>
                  <div className="card-gold">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-[#D4AF37]">{client.user?.name || 'Cliente'}</h3>
                        <p className="text-sm text-gray-500 font-light">{client.user?.email}</p>
                      </div>
                      <Badge 
                        variant={client.lastWorkout ? "default" : "secondary"}
                        className={client.lastWorkout ? "bg-[#D4AF37] text-black" : "bg-gray-800 text-gray-400"}
                      >
                        {client.lastWorkout ? "Activo" : "Inactivo"}
                      </Badge>
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Total entrenamientos:</span>
                        <span className="font-semibold text-gray-300">{client.totalWorkouts}</span>
                      </div>
                      {client.lastWorkout && (
                        <div className="flex justify-between">
                          <span className="text-gray-500">Último entrenamiento:</span>
                          <span className="font-semibold text-gray-300">
                            {new Date(client.lastWorkout.date).toLocaleDateString('es-ES')}
                          </span>
                        </div>
                      )}
                      {client.currentWeight && (
                        <div className="flex justify-between">
                          <span className="text-gray-500">Peso actual:</span>
                          <span className="font-semibold text-gray-300">{client.currentWeight} kg</span>
                        </div>
                      )}
                    </div>

                    <Button className="btn-gold-outline w-full mt-4">
                      VER DETALLES
                    </Button>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="card-gold text-center py-12">
              <div className="icon-gold w-16 h-16 mx-auto mb-6">
                <Users className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-semibold text-[#D4AF37] mb-3">
                {user?.role === 'admin' ? 'No hay clientes en el sistema' : 'No tienes clientes aún'}
              </h3>
              <p className="text-gray-400 font-light">
                {user?.role === 'admin' 
                  ? 'Los clientes aparecerán aquí cuando se registren' 
                  : 'Los clientes aparecerán aquí cuando se registren y te asignen como entrenador'}
              </p>
            </div>
          )}
        </div>

        {/* Client Progress Section */}
        <div className="mt-12 mb-12">
          <div className="mb-8">
            <h2 className="text-3xl">PROGRESO DE CLIENTES</h2>
            <div className="h-0.5 w-20 bg-[#D4AF37] mt-3"></div>
            <p className="text-sm text-gray-400 mt-2 font-light">
              Visualiza el progreso agregado de todos tus clientes
            </p>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="card-gold">
              <div className="flex items-center gap-3 mb-6">
                <div className="icon-gold w-12 h-12">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl">EVOLUCIÓN DE PESO</h3>
                  <p className="text-sm text-gray-400 font-light">Promedio de todos los clientes</p>
                </div>
              </div>
              <div className="h-64">
                <WeightChart data={aggregatedWeightData || []} />
              </div>
            </div>

            <div className="card-gold">
              <div className="flex items-center gap-3 mb-6">
                <div className="icon-gold w-12 h-12">
                  <BarChart3 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl">VOLUMEN SEMANAL</h3>
                  <p className="text-sm text-gray-400 font-light">Total de todos los clientes</p>
                </div>
              </div>
              <div className="h-64">
                <VolumeChart data={aggregatedVolumeData || []} />
              </div>
            </div>

            <div className="card-gold">
              <div className="flex items-center gap-3 mb-6">
                <div className="icon-gold w-12 h-12">
                  <Activity className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl">DISTRIBUCIÓN MUSCULAR</h3>
                  <p className="text-sm text-gray-400 font-light">Grupos musculares más trabajados</p>
                </div>
              </div>
              <div className="h-64">
                <MuscleDistributionChart data={aggregatedMuscleData || []} />
              </div>
            </div>

            <div className="card-gold">
              <div className="flex items-center gap-3 mb-6">
                <div className="icon-gold w-12 h-12">
                  <TrendingUp className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl">PROGRESO DE FUERZA</h3>
                  <p className="text-sm text-gray-400 font-light">Ejercicios principales</p>
                </div>
              </div>
              <div className="h-64">
                <StrengthProgressChart data={aggregatedStrengthData || []} />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link href="/trainer/routines">
            <div className="card-gold">
              <div className="flex items-center gap-4">
                <div className="icon-gold w-14 h-14">
                  <Activity className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-semibold text-[#D4AF37] text-lg">MIS RUTINAS</h3>
                  <p className="text-sm text-gray-400 font-light">Ver y gestionar rutinas creadas</p>
                </div>
              </div>
            </div>
          </Link>

          <Link href="/trainer/exercises">
            <div className="card-gold">
              <div className="flex items-center gap-4">
                <div className="icon-gold w-14 h-14">
                  <TrendingUp className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-semibold text-[#D4AF37] text-lg">BIBLIOTECA DE EJERCICIOS</h3>
                  <p className="text-sm text-gray-400 font-light">Ver y agregar ejercicios</p>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}

