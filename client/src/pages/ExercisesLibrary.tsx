import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Video, Edit2, Trash2, ArrowLeft, ChevronLeft, ChevronRight, X } from "lucide-react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const extractVideoId = (url: string): { type: 'youtube' | 'vimeo' | 'unknown', id: string } | null => {
  if (!url) return null;
  
  // YouTube
  const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
  if (youtubeMatch) return { type: 'youtube', id: youtubeMatch[1] };
  
  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return { type: 'vimeo', id: vimeoMatch[1] };
  
  return null;
};

const getEmbedUrl = (videoData: { type: 'youtube' | 'vimeo' | 'unknown', id: string } | null): string | null => {
  if (!videoData) return null;
  if (videoData.type === 'youtube') return `https://www.youtube.com/embed/${videoData.id}`;
  if (videoData.type === 'vimeo') return `https://player.vimeo.com/video/${videoData.id}`;
  return null;
};

interface ExerciseWithVideos {
  id: number;
  name: string;
  muscleGroup: string;
  videoUrl?: string | null;
  description?: string | null;
  videos?: Array<{
    id: number;
    videoUrl: string;
    title?: string | null;
    description?: string | null;
    platform?: string | null;
  }>;
}

export default function ExercisesLibrary() {
  const { data: exercises, isLoading, refetch } = trpc.exercises.list.useQuery();
  const createExercise = trpc.exercises.create.useMutation({
    onSuccess: () => {
      toast.success("Ejercicio creado exitosamente");
      refetch();
      setShowForm(false);
      resetForm();
    },
    onError: (error) => {
      toast.error("Error: " + error.message);
    },
  });

  const addVideo = trpc.exercises.addVideo.useMutation({
    onSuccess: () => {
      toast.success("Video agregado exitosamente");
      refetch();
      setEditingExerciseId(null);
      setNewVideoUrl("");
      setNewVideoTitle("");
    },
    onError: (error) => {
      toast.error("Error: " + error.message);
    },
  });

  const deleteVideo = trpc.exercises.deleteVideo.useMutation({
    onSuccess: () => {
      toast.success("Video eliminado exitosamente");
      refetch();
    },
    onError: (error) => {
      toast.error("Error: " + error.message);
    },
  });

  const [showForm, setShowForm] = useState(false);
  const [editingExerciseId, setEditingExerciseId] = useState<number | null>(null);
  const [selectedVideoIndex, setSelectedVideoIndex] = useState<number>(0);
  const [newVideoUrl, setNewVideoUrl] = useState("");
  const [newVideoTitle, setNewVideoTitle] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    muscleGroup: "",
    videoUrl: "",
    description: "",
  });

  const resetForm = () => {
    setFormData({
      name: "",
      muscleGroup: "",
      videoUrl: "",
      description: "",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.muscleGroup) {
      toast.error("Nombre y grupo muscular son requeridos");
      return;
    }
    createExercise.mutate(formData);
  };

  const handleAddVideo = () => {
    if (!newVideoUrl) {
      toast.error("URL del video es requerida");
      return;
    }
    if (!editingExerciseId) return;

    const videoData = extractVideoId(newVideoUrl);
    addVideo.mutate({
      exerciseId: editingExerciseId,
      videoUrl: newVideoUrl,
      title: newVideoTitle || undefined,
      platform: videoData?.type,
    });
  };

  const muscleGroups = [
    "Pecho",
    "Espalda",
    "Hombros",
    "Brazos",
    "Antebrazos",
    "Abdominales",
    "Piernas",
    "Glúteos",
    "Cardio",
  ];

  const videoPreviewData = formData.videoUrl ? extractVideoId(formData.videoUrl) : null;
  const embedUrl = videoPreviewData ? getEmbedUrl(videoPreviewData) : null;

  const editingExercise = exercises?.find(e => e.id === editingExerciseId) as ExerciseWithVideos | undefined;
  const exerciseVideos = editingExercise?.videos || [];
  const currentVideo = exerciseVideos[selectedVideoIndex];
  const currentVideoData = currentVideo ? extractVideoId(currentVideo.videoUrl) : null;
  const currentEmbedUrl = currentVideoData ? getEmbedUrl(currentVideoData) : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="container py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/trainer/dashboard">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-5 h-5 mr-2" />
                  Volver
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Biblioteca de Ejercicios</h1>
                <p className="text-gray-600 mt-1">Gestiona tu catálogo de ejercicios</p>
              </div>
            </div>
            <Button
              size="lg"
              className="bg-gradient-to-r from-purple-600 to-purple-700"
              onClick={() => setShowForm(!showForm)}
            >
              <Plus className="w-5 h-5 mr-2" />
              Nuevo Ejercicio
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container py-8">
        {/* Form */}
        {showForm && (
          <Card className="p-6 mb-8 bg-gradient-to-br from-purple-50 to-blue-50">
            <h2 className="text-2xl font-bold mb-6">Crear Nuevo Ejercicio</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre del Ejercicio *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Ej: Flexiones"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Grupo Muscular *
                  </label>
                  <select
                    value={formData.muscleGroup}
                    onChange={(e) => setFormData({ ...formData, muscleGroup: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  >
                    <option value="">Seleccionar grupo muscular</option>
                    {muscleGroups.map((group) => (
                      <option key={group} value={group}>
                        {group}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    URL del Video
                  </label>
                  <input
                    type="url"
                    value={formData.videoUrl}
                    onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Ej: https://youtube.com/watch?v=..."
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Puedes usar links de YouTube, Vimeo, TikTok, Instagram o cualquier plataforma de video
                  </p>
                </div>

                {/* Video Preview */}
                {embedUrl && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Vista Previa
                    </label>
                    <div className="bg-black rounded-lg overflow-hidden aspect-video shadow-lg">
                      <iframe
                        width="100%"
                        height="100%"
                        src={embedUrl}
                        title="Video preview"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descripción
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Describe el ejercicio, técnica, recomendaciones..."
                  rows={4}
                />
              </div>

              <div className="flex gap-4">
                <Button
                  type="submit"
                  className="bg-gradient-to-r from-purple-600 to-purple-700"
                  disabled={createExercise.isPending}
                >
                  {createExercise.isPending ? "Creando..." : "Crear Ejercicio"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                >
                  Cancelar
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Exercises List */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Cargando ejercicios...</p>
          </div>
        ) : exercises && exercises.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exercises.map((exercise) => (
              <Card key={exercise.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                {/* Video Preview */}
                {exercise.videoUrl ? (
                  <div className="bg-gray-900 h-40 flex items-center justify-center relative">
                    <Video className="w-12 h-12 text-gray-400" />
                    <div className="absolute top-2 right-2">
                      <Badge className="bg-green-500">Video</Badge>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gradient-to-br from-purple-100 to-blue-100 h-40 flex items-center justify-center">
                    <div className="text-center">
                      <Video className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">Sin video</p>
                    </div>
                  </div>
                )}

                {/* Content */}
                <div className="p-4">
                  <h3 className="font-semibold text-lg mb-2">{exercise.name}</h3>
                  <Badge className="mb-3">{exercise.muscleGroup}</Badge>

                  {exercise.description && (
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                      {exercise.description}
                    </p>
                  )}

                  {exercise.videoUrl && (
                    <a
                      href={exercise.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-purple-600 hover:text-purple-700 font-medium mb-4 block"
                    >
                      Ver Video →
                    </a>
                  )}

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        setEditingExerciseId(exercise.id);
                        setSelectedVideoIndex(0);
                      }}
                    >
                      <Edit2 className="w-4 h-4 mr-1" />
                      Editar Video
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 text-red-600 hover:text-red-700"
                      disabled
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Eliminar
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <Video className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No hay ejercicios aún
            </h3>
            <p className="text-gray-600 mb-6">
              Crea tu primer ejercicio haciendo clic en "Nuevo Ejercicio"
            </p>
            <Button
              size="lg"
              className="bg-gradient-to-r from-purple-600 to-purple-700"
              onClick={() => setShowForm(true)}
            >
              <Plus className="w-5 h-5 mr-2" />
              Crear Primer Ejercicio
            </Button>
          </Card>
        )}
      </div>

      {/* Modal para editar videos */}
      {editingExercise && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold">
                  Gestionar Videos - {editingExercise.name}
                </h2>
                <button
                  onClick={() => setEditingExerciseId(null)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {/* Videos List */}
              {exerciseVideos.length > 0 && (
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-4">Videos Existentes</h3>
                  
                  {/* Video Viewer */}
                  {currentVideo && currentEmbedUrl && (
                    <div className="mb-4">
                      <div className="bg-black rounded-lg overflow-hidden aspect-video shadow-lg mb-4">
                        <iframe
                          width="100%"
                          height="100%"
                          src={currentEmbedUrl}
                          title={currentVideo.title || "Video"}
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="w-full h-full"
                        />
                      </div>
                      {currentVideo.title && (
                        <p className="text-sm font-medium text-gray-700 mb-2">{currentVideo.title}</p>
                      )}
                      {currentVideo.description && (
                        <p className="text-sm text-gray-600 mb-4">{currentVideo.description}</p>
                      )}
                    </div>
                  )}

                  {/* Navigation */}
                  {exerciseVideos.length > 1 && (
                    <div className="flex items-center justify-between mb-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedVideoIndex((prev) => (prev === 0 ? exerciseVideos.length - 1 : prev - 1))}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      <span className="text-sm text-gray-600">
                        Video {selectedVideoIndex + 1} de {exerciseVideos.length}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedVideoIndex((prev) => (prev === exerciseVideos.length - 1 ? 0 : prev + 1))}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  )}

                  {/* Delete Button */}
                  {currentVideo && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-red-600 hover:text-red-700 mb-6"
                      onClick={() => {
                        deleteVideo.mutate({ videoId: currentVideo.id });
                      }}
                      disabled={deleteVideo.isPending}
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      {deleteVideo.isPending ? "Eliminando..." : "Eliminar Este Video"}
                    </Button>
                  )}
                </div>
              )}

              {/* Add New Video */}
              <div className="border-t pt-6">
                <h3 className="text-lg font-semibold mb-4">Agregar Nuevo Video</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      URL del Video *
                    </label>
                    <input
                      type="url"
                      value={newVideoUrl}
                      onChange={(e) => setNewVideoUrl(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Ej: https://youtube.com/watch?v=..."
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Título del Video (opcional)
                    </label>
                    <input
                      type="text"
                      value={newVideoTitle}
                      onChange={(e) => setNewVideoTitle(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      placeholder="Ej: Técnica correcta"
                    />
                  </div>

                  <div className="flex gap-4">
                    <Button
                      className="bg-gradient-to-r from-purple-600 to-purple-700"
                      onClick={handleAddVideo}
                      disabled={addVideo.isPending || !newVideoUrl}
                    >
                      {addVideo.isPending ? "Agregando..." : "Agregar Video"}
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => setEditingExerciseId(null)}
                    >
                      Cerrar
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

