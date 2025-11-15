import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MetricCard } from "@/components/charts/MetricCard";
import { Activity, TrendingUp, Clock, Trophy, Video, Dumbbell, Camera, Award, ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { Line, Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function DemoPage() {
  const [activeTab, setActiveTab] = useState("dashboard");

  // Datos de ejemplo para el dashboard
  const stats = {
    totalWorkouts: 24,
    totalVolume: 45600,
    totalDuration: 1440, // minutos
    progress: 68,
  };

  // Datos de ejemplo para gráfico de peso
  const weightChartData = {
    labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6'],
    datasets: [
      {
        label: 'Peso (kg)',
        data: [72, 71.5, 71.8, 71.2, 70.8, 70.5],
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 4,
      },
    ],
  };

  // Datos de ejemplo para gráfico de volumen
  const volumeChartData = {
    labels: ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6'],
    datasets: [
      {
        label: 'Volumen Semanal (kg)',
        data: [6200, 6800, 7200, 7600, 8100, 8400],
        backgroundColor: 'rgba(147, 51, 234, 0.8)',
        borderColor: 'rgb(147, 51, 234)',
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        grid: { color: 'rgba(0, 0, 0, 0.05)' },
      },
      x: {
        grid: { display: false },
      },
    },
  };

  // Rutina de ejemplo
  const sampleRoutine = {
    name: "Rutina Glúteo y Femoral - 4 Días",
    days: [
      {
        dayNumber: 1,
        name: "Glúteo y Femoral",
        exercises: [
          {
            name: "Peso muerto sumo landmine",
            muscleGroup: "Glúteo",
            sets: 3,
            reps: "8-12",
            videoUrl: "https://www.youtube.com/watch?v=example1",
          },
          {
            name: "Hip thrust",
            muscleGroup: "Glúteo",
            sets: 4,
            reps: "10-15",
            videoUrl: "https://www.instagram.com/reel/example2",
          },
          {
            name: "Curl femoral",
            muscleGroup: "Femoral",
            sets: 3,
            reps: "12-15",
            videoUrl: "https://www.tiktok.com/@example3",
          },
        ],
      },
    ],
  };

  // Fotos de progreso de ejemplo
  const progressPhotos = [
    {
      id: 1,
      date: "2025-01-15",
      weight: 72,
      imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400",
      notes: "Inicio del programa",
    },
    {
      id: 2,
      date: "2025-02-15",
      weight: 70.5,
      imageUrl: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400",
      notes: "Primer mes completado",
    },
    {
      id: 3,
      date: "2025-03-15",
      weight: 69,
      imageUrl: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=400",
      notes: "Excelente progreso",
    },
  ];

  // Records personales de ejemplo
  const personalRecords = [
    { exerciseName: "Hip thrust", weight: 120, reps: 12, date: "2025-03-10" },
    { exerciseName: "Sentadilla búlgara", weight: 35, reps: 10, date: "2025-03-08" },
    { exerciseName: "Peso muerto sumo", weight: 80, reps: 8, date: "2025-03-05" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
        <div className="container py-8">
          <Link href="/">
            <Button variant="ghost" className="mb-4 text-white hover:bg-white/20">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver al Inicio
            </Button>
          </Link>
          <h1 className="text-4xl font-bold mb-2">🎯 Demostración Interactiva</h1>
          <p className="text-purple-100 text-lg">
            Explora todas las funcionalidades de Fitness Tracker Pro con datos de ejemplo
          </p>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="container py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-8">
            <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
            <TabsTrigger value="routine">Rutina</TabsTrigger>
            <TabsTrigger value="workout">Entrenamiento</TabsTrigger>
            <TabsTrigger value="progress">Progreso</TabsTrigger>
          </TabsList>

          {/* Dashboard Tab */}
          <TabsContent value="dashboard">
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold mb-4">Dashboard del Cliente</h2>
                <p className="text-gray-600 mb-6">
                  Vista principal con métricas en tiempo real y gráficos de progreso
                </p>
              </div>

              {/* Metrics Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <MetricCard
                  title="Entrenamientos"
                  value={stats.totalWorkouts}
                  icon={Activity}
                  gradient="blue"
                />
                <MetricCard
                  title="Volumen"
                  value={`${stats.totalVolume.toLocaleString()} kg`}
                  icon={TrendingUp}
                  gradient="green"
                />
                <MetricCard
                  title="Tiempo"
                  value={`${Math.round(stats.totalDuration / 60)}h`}
                  icon={Clock}
                  gradient="purple"
                />
                <MetricCard
                  title="Progreso"
                  value={`${stats.progress}%`}
                  icon={Trophy}
                  gradient="orange"
                />
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Progreso de Peso</h3>
                  <div className="h-64">
                    <Line data={weightChartData} options={chartOptions} />
                  </div>
                </Card>

                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Volumen Semanal</h3>
                  <div className="h-64">
                    <Bar data={volumeChartData} options={chartOptions} />
                  </div>
                </Card>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <h3 className="font-semibold text-blue-900 mb-2">💡 Actualización en Tiempo Real</h3>
                <p className="text-blue-800">
                  Los dashboards se actualizan automáticamente cada 30-60 segundos para mostrar
                  los datos más recientes sin necesidad de recargar la página.
                </p>
              </div>
            </div>
          </TabsContent>

          {/* Routine Tab */}
          <TabsContent value="routine">
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-4">Rutina Personalizada</h2>
                <p className="text-gray-600 mb-6">
                  Visualización de la rutina asignada por el entrenador con videos demostrativos
                </p>
              </div>

              <Card className="p-6 bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
                <h3 className="text-xl font-bold mb-2">{sampleRoutine.name}</h3>
                <p className="text-gray-600">Creada por tu entrenador personal</p>
              </Card>

              {sampleRoutine.days.map((day) => (
                <div key={day.dayNumber}>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                      {day.dayNumber}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">{day.name}</h3>
                      <p className="text-gray-600">{day.exercises.length} ejercicios</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {day.exercises.map((exercise, index) => (
                      <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <span className="text-sm font-semibold text-purple-600 bg-purple-100 px-2 py-1 rounded">
                                #{index + 1}
                              </span>
                              <h4 className="text-lg font-semibold">{exercise.name}</h4>
                            </div>
                            
                            <div className="flex flex-wrap gap-3 mb-3">
                              <Badge variant="secondary" className="bg-blue-100 text-blue-700">
                                {exercise.muscleGroup}
                              </Badge>
                              <Badge variant="secondary" className="bg-green-100 text-green-700">
                                {exercise.sets} series
                              </Badge>
                              <Badge variant="secondary" className="bg-orange-100 text-orange-700">
                                {exercise.reps} reps
                              </Badge>
                            </div>

                            <Button size="sm" variant="outline" className="text-red-600 border-red-300 hover:bg-red-50">
                              <Video className="w-4 h-4 mr-2" />
                              Ver Video Demostrativo
                            </Button>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              ))}

              <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                <h3 className="font-semibold text-green-900 mb-2">🎥 Videos Integrados</h3>
                <p className="text-green-800">
                  Cada ejercicio incluye un video demostrativo de YouTube, Instagram o TikTok
                  para asegurar la técnica correcta.
                </p>
              </div>
            </div>
          </TabsContent>

          {/* Workout Tab */}
          <TabsContent value="workout">
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-bold mb-4">Registro de Entrenamiento</h2>
                <p className="text-gray-600 mb-6">
                  Formulario completo para registrar cada sesión con peso, repeticiones y RPE
                </p>
              </div>

              <Card className="p-6">
                <h3 className="font-semibold mb-4">Información General</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Nombre del Día</label>
                    <div className="border rounded-lg px-3 py-2 bg-gray-50">
                      Día 1 - Glúteo y Femoral
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Duración (minutos)</label>
                    <div className="border rounded-lg px-3 py-2 bg-gray-50">
                      60
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Notas Generales</label>
                  <div className="border rounded-lg px-3 py-2 bg-gray-50">
                    Excelente sesión, me sentí con mucha energía
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="text-sm font-semibold text-purple-600 bg-purple-100 px-2 py-1 rounded">
                        #1
                      </span>
                      <h3 className="text-lg font-semibold">Hip thrust</h3>
                    </div>
                    <Badge variant="secondary">Glúteo</Badge>
                  </div>
                </div>

                <div className="space-y-3">
                  {[
                    { set: 1, weight: 100, reps: 12, rpe: 7 },
                    { set: 2, weight: 110, reps: 10, rpe: 8 },
                    { set: 3, weight: 120, reps: 8, rpe: 9 },
                  ].map((set) => (
                    <div key={set.set} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm font-medium w-16">Serie {set.set}</span>
                      <div className="flex-1 grid grid-cols-3 gap-3 text-sm">
                        <div>
                          <span className="text-gray-600">Peso:</span>
                          <span className="font-semibold ml-2">{set.weight} kg</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Reps:</span>
                          <span className="font-semibold ml-2">{set.reps}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">RPE:</span>
                          <span className="font-semibold ml-2">{set.rpe}/10</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 p-4 bg-purple-50 border border-purple-200 rounded-lg">
                  <p className="text-sm text-purple-900">
                    <strong>Volumen total:</strong> {(100*12 + 110*10 + 120*8).toLocaleString()} kg
                  </p>
                </div>
              </Card>

              <div className="bg-orange-50 border border-orange-200 rounded-lg p-6">
                <h3 className="font-semibold text-orange-900 mb-2">📊 Cálculo Automático</h3>
                <p className="text-orange-800">
                  El volumen total (peso × reps) se calcula automáticamente para cada ejercicio
                  y para toda la sesión, facilitando el seguimiento del progreso.
                </p>
              </div>
            </div>
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress">
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold mb-4">Seguimiento de Progreso</h2>
                <p className="text-gray-600 mb-6">
                  Fotos, medidas corporales y records personales
                </p>
              </div>

              {/* Photos */}
              <div>
                <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Camera className="w-6 h-6 text-purple-600" />
                  Fotos de Progreso
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {progressPhotos.map((photo) => (
                    <Card key={photo.id} className="overflow-hidden">
                      <img
                        src={photo.imageUrl}
                        alt="Progress"
                        className="w-full h-64 object-cover"
                      />
                      <div className="p-4">
                        <p className="text-sm text-gray-600 mb-2">
                          {new Date(photo.date).toLocaleDateString('es-ES', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </p>
                        <p className="font-semibold mb-2">{photo.weight} kg</p>
                        <p className="text-sm text-gray-700">{photo.notes}</p>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Records */}
              <div>
                <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Award className="w-6 h-6 text-yellow-600" />
                  Records Personales
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {personalRecords.map((record, index) => (
                    <Card key={index} className="p-6">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <Trophy className="w-6 h-6 text-yellow-600" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-lg mb-2">{record.exerciseName}</h4>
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
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
                <h3 className="font-semibold text-purple-900 mb-2">☁️ Almacenamiento en la Nube</h3>
                <p className="text-purple-800">
                  Las fotos se almacenan automáticamente en Amazon S3 con URLs públicas.
                  Los records personales se calculan automáticamente al registrar entrenamientos.
                </p>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* CTA Section */}
        <Card className="mt-12 p-8 bg-gradient-to-r from-purple-600 to-blue-600 text-white">
          <div className="text-center">
            <Dumbbell className="w-16 h-16 mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-4">¿Listo para comenzar?</h2>
            <p className="text-xl mb-6 text-purple-100">
              Inicia sesión para acceder a todas las funcionalidades de Fitness Tracker Pro
            </p>
            <Link href="/">
              <Button size="lg" className="bg-white text-purple-700 hover:bg-purple-50">
                Volver al Inicio
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

