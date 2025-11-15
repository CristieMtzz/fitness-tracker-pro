import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { MetricCard } from "@/components/charts/MetricCard";
import { WeightChart } from "@/components/charts/WeightChart";
import { VolumeChart } from "@/components/charts/VolumeChart";
import { MuscleDistributionChart } from "@/components/charts/MuscleDistributionChart";
import { StrengthProgressChart } from "@/components/charts/StrengthProgressChart";
import { Activity, TrendingUp, Clock, Trophy, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";


export default function ClientDashboard() {
  const { user } = useAuth();
  const logoutMutation = trpc.auth.logout.useMutation();
  const { data: stats, isLoading: statsLoading } = trpc.dashboard.getStats.useQuery(undefined, {
    refetchInterval: 10000,
  });
  
  // Obtener ID del cliente para actualizaciones en tiempo real
  const { data: clientProfile } = trpc.trainer.getClientDetails.useQuery(
    { clientId: user?.id || 0 },
    { enabled: !!user?.id }
  );
  
  // Escuchar actualizaciones en tiempo real
  

  const { data: weightData, isLoading: weightLoading } = trpc.dashboard.getWeightChart.useQuery(undefined, {
    refetchInterval: 15000, // Refetch every 15 seconds
  });
  const { data: volumeData, isLoading: volumeLoading } = trpc.dashboard.getVolumeChart.useQuery(undefined, {
    refetchInterval: 15000, // Refetch every 15 seconds
  });
  const { data: muscleData } = trpc.dashboard.getMuscleDistribution.useQuery();
  const { data: strengthData } = trpc.dashboard.getStrengthProgress.useQuery();

  if (!user) {
    return null;
  }

  const totalWorkouts = stats?.totalWorkouts || 0;
  const totalVolume = stats?.totalVolume || 0;
  const totalDuration = stats?.totalDuration || 0;
  
  // Calculate progress percentage (example: based on workouts completed)
  const targetWorkouts = 50;
  const progress = Math.min(Math.round((totalWorkouts / targetWorkouts) * 100), 100);

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="bg-black border-b border-[#D4AF37]/20">
        <div className="container py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl">
                ¡HOLA, {(user.name || 'USUARIO').toUpperCase()}!
              </h1>
              <div className="h-0.5 w-24 bg-[#D4AF37] mt-4 mb-3"></div>
              <p className="text-gray-400 font-light">Tu rutina personalizada</p>
            </div>
            <div className="flex gap-3">
            <Link href="/analytics">
              <Button className="btn-gold">
                <TrendingUp className="w-5 h-5 mr-2" />
                Análisis Avanzado
              </Button>
            </Link>
            <Link href="/workout/new">
              <Button className="btn-gold">
                <Activity className="w-5 h-5 mr-2" />
                Registrar Entrenamiento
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
        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statsLoading ? (
            <>
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-lg" />
              ))}
            </>
          ) : (
            <>
              <MetricCard
                title="Entrenamientos"
                value={totalWorkouts}
                icon={Activity}
                gradient="blue"
              />
              <MetricCard
                title="Volumen"
                value={`${totalVolume.toLocaleString()} kg`}
                icon={TrendingUp}
                gradient="green"
              />
              <MetricCard
                title="Tiempo"
                value={`${Math.round(totalDuration / 60)}h`}
                icon={Clock}
                gradient="purple"
              />
              <MetricCard
                title="Progreso"
                value={`${progress}%`}
                icon={Trophy}
                gradient="orange"
              />
            </>
          )}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {weightLoading ? (
            <Skeleton className="h-80 rounded-lg" />
          ) : (
            <div className="card-gold">
              <h3 className="text-xl mb-6">PROGRESO DE PESO</h3>
              <div className="h-0.5 w-20 bg-[#D4AF37] mb-6"></div>
              <div className="h-64">
                <WeightChart data={weightData || []} />
              </div>
            </div>
          )}
          
          {volumeLoading ? (
            <Skeleton className="h-80 rounded-lg" />
          ) : (
            <div className="card-gold">
              <h3 className="text-xl mb-6">VOLUMEN SEMANAL</h3>
              <div className="h-0.5 w-20 bg-[#D4AF37] mb-6"></div>
              <div className="h-64">
                <VolumeChart data={volumeData || []} />
              </div>
            </div>
          )}
        </div>

        {/* Additional Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <div className="card-gold">
            <h3 className="text-xl mb-6">DISTRIBUCIÓN POR GRUPO MUSCULAR</h3>
            <div className="h-0.5 w-20 bg-[#D4AF37] mb-6"></div>
            <div className="h-64">
              <MuscleDistributionChart data={muscleData || []} />
            </div>
          </div>
          
          <div className="card-gold">
            <h3 className="text-xl mb-6">PROGRESO DE FUERZA</h3>
            <div className="h-0.5 w-20 bg-[#D4AF37] mb-6"></div>
            <div className="h-64">
              <StrengthProgressChart data={strengthData || []} />
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link href="/routine">
            <div className="card-gold">
              <div className="flex items-center gap-4">
                <div className="icon-gold w-14 h-14">
                  <Activity className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-semibold text-[#D4AF37] text-lg">MI RUTINA</h3>
                  <p className="text-sm text-gray-400 font-light">Ver ejercicios del día</p>
                </div>
              </div>
            </div>
          </Link>

          <Link href="/progress">
            <div className="card-gold">
              <div className="flex items-center gap-4">
                <div className="icon-gold w-14 h-14">
                  <TrendingUp className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-semibold text-[#D4AF37] text-lg">PROGRESO</h3>
                  <p className="text-sm text-gray-400 font-light">Fotos y medidas</p>
                </div>
              </div>
            </div>
          </Link>

          <Link href="/history">
            <div className="card-gold">
              <div className="flex items-center gap-4">
                <div className="icon-gold w-14 h-14">
                  <Clock className="w-7 h-7" />
                </div>
                <div>
                  <h3 className="font-semibold text-[#D4AF37] text-lg">HISTORIAL</h3>
                  <p className="text-sm text-gray-400 font-light">Ver entrenamientos</p>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}

