import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, Save, ArrowLeft, Video, ChevronDown, ChevronUp } from "lucide-react";
import { toast } from "sonner";

const extractVideoId = (url: string): { type: string; id: string } | null => {
  if (!url) return null;
  
  // YouTube
  const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
  if (youtubeMatch) return { type: 'youtube', id: youtubeMatch[1] };
  
  // YouTube Shorts
  const youtubeShorts = url.match(/youtube\.com\/shorts\/([^/?]+)/);
  if (youtubeShorts) return { type: 'youtube', id: youtubeShorts[1] };
  
  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return { type: 'vimeo', id: vimeoMatch[1] };
  
  // TikTok
  const tiktokMatch = url.match(/(?:tiktok\.com\/@[\w.-]+\/video\/|vm\.tiktok\.com\/)(\d+)/);
  if (tiktokMatch) return { type: 'tiktok', id: tiktokMatch[1] };
  
  // Instagram
  const instagramMatch = url.match(/instagram\.com\/(?:p|reel)\/([^/?]+)/);
  if (instagramMatch) return { type: 'instagram', id: instagramMatch[1] };
  
  return null;
};

const getEmbedUrl = (videoData: { type: string; id: string } | null): string | null => {
  if (!videoData) return null;
  
  switch (videoData.type) {
    case 'youtube':
      return `https://www.youtube.com/embed/${videoData.id}`;
    case 'vimeo':
      return `https://player.vimeo.com/video/${videoData.id}`;
    case 'tiktok':
      return `https://www.tiktok.com/embed/v2/${videoData.id}`;
    case 'instagram':
      return `https://www.instagram.com/p/${videoData.id}/embed`;
    default:
      return null;
  }
};

interface ExerciseInDay {
  exerciseId: number;
  orderIndex: number;
  sets: number;
  suggestedReps: string;
  notes: string;
  videoUrl?: string;
}

interface RoutineDay {
  name: string;
  dayNumber: number;
  exercises: ExerciseInDay[];
}

export default function CreateRoutinePage() {
  const [, navigate] = useLocation();
  const [routineName, setRoutineName] = useState("");
  const [description, setDescription] = useState("");
  const [days, setDays] = useState<RoutineDay[]>([
    { name: "Día 1", dayNumber: 1, exercises: [] }
  ]);
  const [expandedVideo, setExpandedVideo] = useState<string | null>(null);
  const [expandedVideoForm, setExpandedVideoForm] = useState<string | null>(null);

  const { data: exercises } = trpc.exercises.list.useQuery();
  const createRoutine = trpc.routines.create.useMutation({
    onSuccess: () => {
      toast.success("Rutina creada exitosamente");
      navigate("/trainer");
    },
    onError: (error) => {
      toast.error("Error: " + error.message);
    }
  });

  const addDay = () => {
    setDays([...days, {
      name: `Día ${days.length + 1}`,
      dayNumber: days.length + 1,
      exercises: []
    }]);
  };

  const removeDay = (index: number) => {
    setDays(days.filter((_, i) => i !== index));
  };

  const addExerciseToDay = (dayIndex: number) => {
    const newDays = [...days];
    newDays[dayIndex].exercises.push({
      exerciseId: exercises?.[0]?.id || 0,
      orderIndex: newDays[dayIndex].exercises.length,
      sets: 3,
      suggestedReps: "10",
      notes: "",
      videoUrl: ""
    });
    setDays(newDays);
  };

  const removeExerciseFromDay = (dayIndex: number, exerciseIndex: number) => {
    const newDays = [...days];
    newDays[dayIndex].exercises = newDays[dayIndex].exercises.filter((_, i) => i !== exerciseIndex);
    setDays(newDays);
  };

  const updateExercise = (dayIndex: number, exerciseIndex: number, field: keyof ExerciseInDay, value: any) => {
    const newDays = [...days];
    newDays[dayIndex].exercises[exerciseIndex] = {
      ...newDays[dayIndex].exercises[exerciseIndex],
      [field]: value
    };
    setDays(newDays);
  };

  const updateDayName = (dayIndex: number, name: string) => {
    const newDays = [...days];
    newDays[dayIndex].name = name;
    setDays(newDays);
  };

  const handleSubmit = () => {
    if (!routineName.trim()) {
      toast.error("Por favor ingresa un nombre para la rutina");
      return;
    }

    if (days.length === 0) {
      toast.error("Agrega al menos un día a la rutina");
      return;
    }

    createRoutine.mutate({
      name: routineName,
      description,
      days: days.map(day => ({
        name: day.name,
        dayNumber: day.dayNumber,
        exercises: day.exercises
      }))
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50 p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Button
              variant="ghost"
              onClick={() => navigate("/trainer")}
              className="mb-4"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
            <h1 className="text-4xl font-bold text-gray-900">Crear Nueva Rutina</h1>
            <p className="text-gray-600 mt-2">Diseña una rutina personalizada para tus clientes</p>
          </div>
          <Button
            size="lg"
            onClick={handleSubmit}
            disabled={createRoutine.isPending}
            className="bg-gradient-to-r from-purple-600 to-purple-700"
          >
            <Save className="w-5 h-5 mr-2" />
            Guardar Rutina
          </Button>
        </div>

        {/* Información básica */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Información Básica</CardTitle>
            <CardDescription>Nombre y descripción de la rutina</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="name">Nombre de la Rutina</Label>
              <Input
                id="name"
                placeholder="Ej: PPL Hipertrofia, Full Body Principiante"
                value={routineName}
                onChange={(e) => setRoutineName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="description">Descripción (opcional)</Label>
              <Textarea
                id="description"
                placeholder="Describe los objetivos y características de esta rutina"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        {/* Días de la rutina */}
        <div className="space-y-4">
          {days.map((day, dayIndex) => (
            <Card key={dayIndex}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex-1 mr-4">
                    <Input
                      value={day.name}
                      onChange={(e) => updateDayName(dayIndex, e.target.value)}
                      className="text-lg font-semibold"
                      placeholder="Nombre del día"
                    />
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeDay(dayIndex)}
                    disabled={days.length === 1}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {day.exercises.map((exercise, exerciseIndex) => {
                  const selectedExercise = exercises?.find(e => e.id === exercise.exerciseId);
                  const videoKey = `${dayIndex}-${exerciseIndex}`;
                  
                  // Usar videoUrl del formulario si existe, sino del ejercicio en BD
                  const videoUrl = exercise.videoUrl || selectedExercise?.videoUrl;
                  const videoData = videoUrl ? extractVideoId(videoUrl) : null;
                  const embedUrl = videoData ? getEmbedUrl(videoData) : null;
                  
                  // Para la vista previa del formulario
                  const formVideoData = exercise.videoUrl ? extractVideoId(exercise.videoUrl) : null;
                  const formEmbedUrl = formVideoData ? getEmbedUrl(formVideoData) : null;
                  
                  return (
                    <div key={exerciseIndex} className="p-4 bg-gray-50 rounded-lg space-y-3 border border-gray-200">
                      <div className="flex gap-4 items-start">
                        <div className="flex-1 space-y-3">
                          <div>
                            <Label className="text-xs">Ejercicio</Label>
                            <Select
                              value={exercise.exerciseId.toString()}
                              onValueChange={(value) => updateExercise(dayIndex, exerciseIndex, 'exerciseId', parseInt(value))}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {exercises?.map(ex => (
                                  <SelectItem key={ex.id} value={ex.id.toString()}>
                                    {ex.name} ({ex.muscleGroup})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <Label className="text-xs">Series</Label>
                              <Input
                                type="number"
                                min="1"
                                value={exercise.sets}
                                onChange={(e) => updateExercise(dayIndex, exerciseIndex, 'sets', parseInt(e.target.value) || 1)}
                              />
                            </div>
                            <div>
                              <Label className="text-xs">Repeticiones</Label>
                              <Input
                                placeholder="Ej: 10-12"
                                value={exercise.suggestedReps}
                                onChange={(e) => updateExercise(dayIndex, exerciseIndex, 'suggestedReps', e.target.value)}
                              />
                            </div>
                          </div>

                          <div>
                            <Label className="text-xs">Notas (opcional)</Label>
                            <Textarea
                              placeholder="Indicaciones especiales, tempo, descanso..."
                              value={exercise.notes}
                              onChange={(e) => updateExercise(dayIndex, exerciseIndex, 'notes', e.target.value)}
                              rows={2}
                            />
                          </div>
                        </div>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeExerciseFromDay(dayIndex, exerciseIndex)}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>

                      {/* Video URL Input */}
                      <div className="border-t pt-3">
                        <button
                          type="button"
                          onClick={() => setExpandedVideoForm(expandedVideoForm === videoKey ? null : videoKey)}
                          className="flex items-center gap-2 text-sm text-purple-600 hover:text-purple-700 font-medium w-full"
                        >
                          <Video className="w-4 h-4" />
                          {expandedVideoForm === videoKey ? (
                            <>
                              <ChevronUp className="w-4 h-4" />
                              Ocultar URL del Video
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-4 h-4" />
                              Agregar URL del Video
                            </>
                          )}
                        </button>

                        {expandedVideoForm === videoKey && (
                          <div className="mt-3 space-y-3">
                            <Input
                              type="url"
                              placeholder="Pega aquí el link de YouTube, TikTok, Instagram, Vimeo..."
                              value={exercise.videoUrl || ""}
                              onChange={(e) => updateExercise(dayIndex, exerciseIndex, 'videoUrl', e.target.value)}
                              className="text-sm"
                            />
                            <p className="text-xs text-gray-500">
                              ✓ YouTube (youtube.com, youtu.be, shorts)
                              <br />✓ TikTok (tiktok.com, vm.tiktok.com)
                              <br />✓ Instagram (instagram.com/p, /reel)
                              <br />✓ Vimeo (vimeo.com)
                            </p>

                            {/* Vista previa del formulario */}
                            {formEmbedUrl && (
                              <div className="bg-black rounded-lg overflow-hidden aspect-video shadow-lg">
                                {formVideoData?.type === 'instagram' ? (
                                  <div className="w-full h-full flex items-center justify-center bg-gray-900">
                                    <div className="text-center text-white">
                                      <Video className="w-8 h-8 mx-auto mb-2" />
                                      <p className="text-xs">Preview de Instagram</p>
                                    </div>
                                  </div>
                                ) : formVideoData?.type === 'tiktok' ? (
                                  <div className="w-full h-full flex items-center justify-center bg-gray-900">
                                    <div className="text-center text-white">
                                      <Video className="w-8 h-8 mx-auto mb-2" />
                                      <p className="text-xs">Preview de TikTok</p>
                                    </div>
                                  </div>
                                ) : (
                                  <iframe
                                    width="100%"
                                    height="100%"
                                    src={formEmbedUrl}
                                    title="Video preview"
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                    className="w-full h-full"
                                  />
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Video Preview from Exercise */}
                      {embedUrl && !exercise.videoUrl && (
                        <div className="border-t pt-3">
                          <button
                            type="button"
                            onClick={() => setExpandedVideo(expandedVideo === videoKey ? null : videoKey)}
                            className="flex items-center gap-2 text-sm text-purple-600 hover:text-purple-700 font-medium"
                          >
                            <Video className="w-4 h-4" />
                            {expandedVideo === videoKey ? "Ocultar" : "Ver"} Video del Ejercicio
                          </button>
                          {expandedVideo === videoKey && (
                            <div className="mt-3 bg-black rounded-lg overflow-hidden aspect-video shadow-lg">
                              <iframe
                                width="100%"
                                height="100%"
                                src={embedUrl}
                                title="Exercise video"
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                                className="w-full h-full"
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                <Button
                  variant="outline"
                  onClick={() => addExerciseToDay(dayIndex)}
                  className="w-full"
                  disabled={!exercises || exercises.length === 0}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Agregar Ejercicio
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <Button
          variant="outline"
          onClick={addDay}
          className="w-full mt-4"
          size="lg"
        >
          <Plus className="w-5 h-5 mr-2" />
          Agregar Día
        </Button>
      </div>
    </div>
  );
}

