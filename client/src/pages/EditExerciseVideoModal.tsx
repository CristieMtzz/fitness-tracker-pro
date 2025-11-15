import { useState } from "react";
import { Button } from "@/components/ui/button";
import { X, Video } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface EditExerciseVideoModalProps {
  exercise: {
    id: number;
    name: string;
    videoUrl?: string | null;
  };
  onClose: () => void;
  onSuccess: () => void;
}

const extractVideoId = (url: string): { type: string; id: string } | null => {
  if (!url) return null;

  // YouTube
  const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
  if (youtubeMatch) return { type: "youtube", id: youtubeMatch[1] };

  // YouTube Shorts
  const youtubeShorts = url.match(/youtube\.com\/shorts\/([^/?]+)/);
  if (youtubeShorts) return { type: "youtube", id: youtubeShorts[1] };

  // Vimeo
  const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return { type: "vimeo", id: vimeoMatch[1] };

  // TikTok
  const tiktokMatch = url.match(/(?:tiktok\.com\/@[\w.-]+\/video\/|vm\.tiktok\.com\/)(\d+)/);
  if (tiktokMatch) return { type: "tiktok", id: tiktokMatch[1] };

  // Instagram
  const instagramMatch = url.match(/instagram\.com\/(?:p|reel)\/([^/?]+)/);
  if (instagramMatch) return { type: "instagram", id: instagramMatch[1] };

  return null;
};

const getEmbedUrl = (videoData: { type: string; id: string } | null): string | null => {
  if (!videoData) return null;

  switch (videoData.type) {
    case "youtube":
      return `https://www.youtube.com/embed/${videoData.id}`;
    case "vimeo":
      return `https://player.vimeo.com/video/${videoData.id}`;
    case "tiktok":
      return `https://www.tiktok.com/embed/v2/${videoData.id}`;
    case "instagram":
      return `https://www.instagram.com/p/${videoData.id}/embed`;
    default:
      return null;
  }
};

export default function EditExerciseVideoModal({
  exercise,
  onClose,
  onSuccess,
}: EditExerciseVideoModalProps) {
  const [videoUrl, setVideoUrl] = useState(exercise.videoUrl || "");
  const [isLoading, setIsLoading] = useState(false);

  const videoData = videoUrl ? extractVideoId(videoUrl) : null;
  const embedUrl = videoData ? getEmbedUrl(videoData) : null;

  const handleSave = async () => {
    if (!videoUrl.trim()) {
      toast.error("Por favor ingresa una URL de video");
      return;
    }

    if (!videoData) {
      toast.error(
        "URL no válida. Usa links de YouTube, Vimeo, TikTok o Instagram"
      );
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/exercises/update-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exerciseId: exercise.id,
          videoUrl,
        }),
      });

      if (!response.ok) {
        throw new Error("Error al actualizar el video");
      }

      toast.success("Video actualizado exitosamente");
      onSuccess();
      onClose();
    } catch (error) {
      toast.error("Error al guardar el video");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveVideo = async () => {
    if (!confirm("¿Estás seguro de que quieres eliminar el video?")) return;

    setIsLoading(true);
    try {
      const response = await fetch("/api/exercises/update-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exerciseId: exercise.id,
          videoUrl: "",
        }),
      });

      if (!response.ok) {
        throw new Error("Error al eliminar el video");
      }

      toast.success("Video eliminado exitosamente");
      setVideoUrl("");
      onSuccess();
    } catch (error) {
      toast.error("Error al eliminar el video");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Editar Video</h2>
            <p className="text-gray-600 text-sm mt-1">{exercise.name}</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* URL Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              URL del Video
            </label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="Pega aquí el link de YouTube, TikTok, Instagram, Vimeo..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-2">
              ✓ YouTube (youtube.com, youtu.be, shorts)
              <br />✓ TikTok (tiktok.com, vm.tiktok.com)
              <br />✓ Instagram (instagram.com/p, /reel)
              <br />✓ Vimeo (vimeo.com)
            </p>
          </div>

          {/* Video Preview */}
          {embedUrl && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Vista Previa
              </label>
              <div className="bg-black rounded-lg overflow-hidden aspect-video shadow-lg">
                {videoData?.type === "instagram" ? (
                  <div className="w-full h-full flex items-center justify-center bg-gray-900">
                    <div className="text-center text-white">
                      <Video className="w-12 h-12 mx-auto mb-2" />
                      <p className="text-sm">Preview de Instagram</p>
                      <a
                        href={videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-purple-400 hover:text-purple-300 text-xs mt-2 block"
                      >
                        Ver en Instagram →
                      </a>
                    </div>
                  </div>
                ) : videoData?.type === "tiktok" ? (
                  <div className="w-full h-full flex items-center justify-center bg-gray-900">
                    <div className="text-center text-white">
                      <Video className="w-12 h-12 mx-auto mb-2" />
                      <p className="text-sm">Preview de TikTok</p>
                      <a
                        href={videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-purple-400 hover:text-purple-300 text-xs mt-2 block"
                      >
                        Ver en TikTok →
                      </a>
                    </div>
                  </div>
                ) : (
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
                )}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Plataforma detectada: <span className="font-semibold capitalize">{videoData?.type}</span>
              </p>
            </div>
          )}

          {/* No Video State */}
          {!videoUrl && (
            <div className="bg-gray-50 rounded-lg p-8 text-center">
              <Video className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">
                Pega un link de video para ver la vista previa
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 border-t bg-gray-50 sticky bottom-0">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1"
          >
            Cancelar
          </Button>
          {videoUrl && (
            <Button
              variant="outline"
              onClick={handleRemoveVideo}
              disabled={isLoading}
              className="flex-1 text-red-600 hover:text-red-700"
            >
              Eliminar Video
            </Button>
          )}
          <Button
            onClick={handleSave}
            disabled={isLoading || !videoUrl}
            className="flex-1 bg-gradient-to-r from-purple-600 to-purple-700"
          >
            {isLoading ? "Guardando..." : "Guardar Video"}
          </Button>
        </div>
      </div>
    </div>
  );
}

