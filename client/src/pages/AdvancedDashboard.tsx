import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { LogOut, BarChart3 } from "lucide-react";
import { Link } from "wouter";
import { AdherenceChart } from "@/components/AdvancedDashboard/AdherenceChart";
import { WeightProgressChart } from "@/components/AdvancedDashboard/WeightProgressChart";
import { VolumeWeeklyChart } from "@/components/AdvancedDashboard/VolumeWeeklyChart";
import { MuscleGroupChart } from "@/components/AdvancedDashboard/MuscleGroupChart";

export default function AdvancedDashboard() {
  const { user, logout } = useAuth();
  const logoutMutation = trpc.auth.logout.useMutation();

  // Fetch analytics data
  const { data: adherenceData, isLoading: adherenceLoading } = trpc.analytics.getAdherence.useQuery();
  const { data: weightData, isLoading: weightLoading } = trpc.analytics.getWeightProgress.useQuery();
  const { data: volumeData, isLoading: volumeLoading } = trpc.analytics.getVolumeByWeek.useQuery();
  const { data: muscleData, isLoading: muscleLoading } = trpc.analytics.getMuscleGroupDistribution.useQuery();
  const { data: summaryData, isLoading: summaryLoading } = trpc.analytics.getSummary.useQuery();

  const handleLogout = async () => {
    await logoutMutation.mutateAsync();
    logout();
  };

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <div className="bg-black border-b border-[#D4AF37]/20">
        <div className="container py-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-[#D4AF37]">ANÁLISIS DE PROGRESO</h1>
              <div className="h-0.5 w-24 bg-[#D4AF37] mt-4 mb-3"></div>
              <p className="text-gray-400 font-light">Visualiza tu progreso en detalle</p>
            </div>
            <div className="flex gap-4">
              <Link href="/dashboard">
                <Button className="btn-gold-outline">
                  <BarChart3 className="w-5 h-5 mr-2" />
                  Volver
                </Button>
              </Link>
              <Button onClick={handleLogout} className="btn-gold-outline">
                <LogOut className="w-5 h-5 mr-2" />
                Cerrar Sesión
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container py-12">
        {/* Summary Cards */}
        {summaryLoading ? (
          <div className="grid grid-cols-4 gap-4 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24 bg-[#D4AF37]/10" />
            ))}
          </div>
        ) : summaryData ? (
          <div className="grid grid-cols-4 gap-4 mb-8">
            <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/20 rounded p-4">
              <p className="text-xs text-gray-400 uppercase">Entrenamientos</p>
              <p className="text-3xl font-bold text-[#D4AF37] mt-2">{summaryData.totalWorkouts}</p>
            </div>
            <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/20 rounded p-4">
              <p className="text-xs text-gray-400 uppercase">Volumen Total</p>
              <p className="text-3xl font-bold text-[#D4AF37] mt-2">{summaryData.totalVolume} kg</p>
            </div>
            <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/20 rounded p-4">
              <p className="text-xs text-gray-400 uppercase">Peso Actual</p>
              <p className="text-3xl font-bold text-[#D4AF37] mt-2">{summaryData.currentWeight} kg</p>
            </div>
            <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/20 rounded p-4">
              <p className="text-xs text-gray-400 uppercase">Cambio de Peso</p>
              <p className={`text-3xl font-bold mt-2 ${summaryData.weightChange < 0 ? "text-green-400" : "text-red-400"}`}>
                {summaryData.weightChange > 0 ? "+" : ""}{summaryData.weightChange} kg
              </p>
            </div>
          </div>
        ) : null}

        {/* Charts Grid */}
        <div className="space-y-8">
          {/* Row 1: Adherence + Weight Progress */}
          <div className="grid grid-cols-2 gap-8">
            {adherenceLoading ? (
              <Skeleton className="h-80 bg-[#D4AF37]/10" />
            ) : adherenceData ? (
              <AdherenceChart
                adherence={adherenceData.adherence}
                completed={adherenceData.completed}
                planned={adherenceData.planned}
              />
            ) : null}

            {weightLoading ? (
              <Skeleton className="h-80 bg-[#D4AF37]/10" />
            ) : weightData ? (
              <WeightProgressChart data={weightData} />
            ) : null}
          </div>

          {/* Row 2: Volume Weekly */}
          {volumeLoading ? (
            <Skeleton className="h-80 bg-[#D4AF37]/10" />
          ) : volumeData ? (
            <VolumeWeeklyChart data={volumeData} />
          ) : null}

          {/* Row 3: Muscle Distribution */}
          {muscleLoading ? (
            <Skeleton className="h-80 bg-[#D4AF37]/10" />
          ) : muscleData ? (
            <MuscleGroupChart data={muscleData} />
          ) : null}
        </div>
      </div>
    </div>
  );
}
