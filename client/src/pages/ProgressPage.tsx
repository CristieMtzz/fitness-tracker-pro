import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ArrowLeft, Upload, Camera, Award, ArrowLeftRight } from "lucide-react";
import { PhotoComparison } from "@/components/PhotoComparison";
import { Link } from "wouter";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export default function ProgressPage() {
  const [photoNotes, setPhotoNotes] = useState("");
  const [photoWeight, setPhotoWeight] = useState<number | undefined>();
  const [photoFile, setPhotoFile] = useState<string>("");
  const [isPhotoDialogOpen, setIsPhotoDialogOpen] = useState(false);

  const [measurementData, setMeasurementData] = useState({
    weight: undefined as number | undefined,
    waist: undefined as number | undefined,
    hips: undefined as number | undefined,
    chest: undefined as number | undefined,
    arms: undefined as number | undefined,
    thighs: undefined as number | undefined,
  });

  const { data: photos, isLoading: photosLoading, refetch: refetchPhotos } = trpc.progress.getPhotos.useQuery();
  const { data: measurements, isLoading: measurementsLoading, refetch: refetchMeasurements } = trpc.progress.getMeasurements.useQuery();
  const { data: records, isLoading: recordsLoading } = trpc.progress.getRecords.useQuery();

  const uploadPhoto = trpc.progress.uploadPhoto.useMutation({
    onSuccess: () => {
      toast.success("Foto subida exitosamente");
      setIsPhotoDialogOpen(false);
      setPhotoNotes("");
      setPhotoWeight(undefined);
      setPhotoFile("");
      refetchPhotos();
    },
    onError: (error) => {
      toast.error("Error al subir foto: " + error.message);
    },
  });

  const addMeasurement = trpc.progress.addMeasurement.useMutation({
    onSuccess: () => {
      toast.success("Medidas registradas exitosamente");
      setMeasurementData({
        weight: undefined,
        waist: undefined,
        hips: undefined,
        chest: undefined,
        arms: undefined,
        thighs: undefined,
      });
      refetchMeasurements();
    },
    onError: (error) => {
      toast.error("Error al registrar medidas: " + error.message);
    },
  });

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoFile(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitPhoto = () => {
    if (!photoFile) {
      toast.error("Selecciona una foto");
      return;
    }

    uploadPhoto.mutate({
      imageData: photoFile,
      notes: photoNotes,
      weight: photoWeight,
    });
  };

  const handleSubmitMeasurement = () => {
    if (Object.values(measurementData).every(v => v === undefined)) {
      toast.error("Ingresa al menos una medida");
      return;
    }

    addMeasurement.mutate(measurementData);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-blue-50">
      <div className="bg-white border-b">
        <div className="container py-6">
          <Link href="/dashboard">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Volver
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Seguimiento de Progreso</h1>
        </div>
      </div>

      <div className="container py-8 max-w-6xl">
        <Tabs defaultValue="photos" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="photos">Fotos</TabsTrigger>
            <TabsTrigger value="comparison">
              <ArrowLeftRight className="w-4 h-4 mr-2" />
              Comparación
            </TabsTrigger>
            <TabsTrigger value="measurements">Medidas</TabsTrigger>
            <TabsTrigger value="records">Records</TabsTrigger>
          </TabsList>

          {/* Photos Tab */}
          <TabsContent value="photos" className="mt-6">
            <div className="mb-6">
              <Dialog open={isPhotoDialogOpen} onOpenChange={setIsPhotoDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-purple-600 to-purple-700">
                    <Camera className="w-4 h-4 mr-2" />
                    Subir Foto de Progreso
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Nueva Foto de Progreso</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Foto</label>
                      <Input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                      />
                      {photoFile && (
                        <img src={photoFile} alt="Preview" className="mt-3 rounded-lg max-h-64 mx-auto" />
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Peso Actual (kg)</label>
                      <Input
                        type="number"
                        step="0.1"
                        placeholder="70.5"
                        value={photoWeight || ""}
                        onChange={(e) => setPhotoWeight(e.target.value ? parseFloat(e.target.value) : undefined)}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Notas</label>
                      <Textarea
                        placeholder="Observaciones, sensaciones..."
                        value={photoNotes}
                        onChange={(e) => setPhotoNotes(e.target.value)}
                        rows={3}
                      />
                    </div>
                    <Button
                      onClick={handleSubmitPhoto}
                      disabled={uploadPhoto.isPending}
                      className="w-full"
                    >
                      {uploadPhoto.isPending ? "Subiendo..." : "Guardar Foto"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {photosLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-80 rounded-lg" />
                ))}
              </div>
            ) : photos && photos.length > 0 ? (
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
                        {new Date(photo.date).toLocaleDateString('es-ES', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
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
                <Camera className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <h3 className="text-xl font-semibold mb-2">No hay fotos de progreso</h3>
                <p className="text-gray-600">Sube tu primera foto para comenzar a seguir tu transformación</p>
              </Card>
            )}
          </TabsContent>

          {/* Comparison Tab */}
          <TabsContent value="comparison" className="mt-6">
            <PhotoComparison photos={photos || []} />
          </TabsContent>

          {/* Measurements Tab */}
          <TabsContent value="measurements" className="mt-6">
            <Card className="p-6 mb-6">
              <h3 className="text-lg font-semibold mb-4">Registrar Nuevas Medidas</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Peso (kg)</label>
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="70.5"
                    value={measurementData.weight || ""}
                    onChange={(e) => setMeasurementData({ ...measurementData, weight: e.target.value ? parseFloat(e.target.value) : undefined })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Cintura (cm)</label>
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="80"
                    value={measurementData.waist || ""}
                    onChange={(e) => setMeasurementData({ ...measurementData, waist: e.target.value ? parseFloat(e.target.value) : undefined })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Cadera (cm)</label>
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="95"
                    value={measurementData.hips || ""}
                    onChange={(e) => setMeasurementData({ ...measurementData, hips: e.target.value ? parseFloat(e.target.value) : undefined })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Pecho (cm)</label>
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="90"
                    value={measurementData.chest || ""}
                    onChange={(e) => setMeasurementData({ ...measurementData, chest: e.target.value ? parseFloat(e.target.value) : undefined })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Brazos (cm)</label>
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="30"
                    value={measurementData.arms || ""}
                    onChange={(e) => setMeasurementData({ ...measurementData, arms: e.target.value ? parseFloat(e.target.value) : undefined })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Piernas (cm)</label>
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="55"
                    value={measurementData.thighs || ""}
                    onChange={(e) => setMeasurementData({ ...measurementData, thighs: e.target.value ? parseFloat(e.target.value) : undefined })}
                  />
                </div>
              </div>
              <Button
                onClick={handleSubmitMeasurement}
                disabled={addMeasurement.isPending}
                className="mt-4"
              >
                {addMeasurement.isPending ? "Guardando..." : "Guardar Medidas"}
              </Button>
            </Card>

            {measurementsLoading ? (
              <Skeleton className="h-64 rounded-lg" />
            ) : measurements && measurements.length > 0 ? (
              <div className="space-y-4">
                {measurements.map((m) => (
                  <Card key={m.id} className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold">
                        {new Date(m.date).toLocaleDateString('es-ES', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </h3>
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                      {m.weight && <div><span className="text-sm text-gray-600">Peso:</span> <span className="font-semibold">{m.weight} kg</span></div>}
                      {m.waist && <div><span className="text-sm text-gray-600">Cintura:</span> <span className="font-semibold">{m.waist} cm</span></div>}
                      {m.hips && <div><span className="text-sm text-gray-600">Cadera:</span> <span className="font-semibold">{m.hips} cm</span></div>}
                      {m.chest && <div><span className="text-sm text-gray-600">Pecho:</span> <span className="font-semibold">{m.chest} cm</span></div>}
                      {m.arms && <div><span className="text-sm text-gray-600">Brazos:</span> <span className="font-semibold">{m.arms} cm</span></div>}
                      {m.thighs && <div><span className="text-sm text-gray-600">Piernas:</span> <span className="font-semibold">{m.thighs} cm</span></div>}
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="p-12 text-center">
                <p className="text-gray-600">No hay medidas registradas</p>
              </Card>
            )}
          </TabsContent>

          {/* Records Tab */}
          <TabsContent value="records" className="mt-6">
            {recordsLoading ? (
              <Skeleton className="h-64 rounded-lg" />
            ) : records && records.length > 0 ? (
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
                <h3 className="text-xl font-semibold mb-2">No hay records personales</h3>
                <p className="text-gray-600">Completa entrenamientos para establecer tus records</p>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

