import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Plus, TrendingUp } from "lucide-react";

interface ProgressTrackerProps {
  measurements: any[];
}

export default function ProgressTracker({ measurements }: ProgressTrackerProps) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    weight: "",
    waist: "",
    hips: "",
    chest: "",
    arms: "",
    thighs: "",
    bodyFat: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const recordMeasurement = trpc.clientDashboard.recordBodyMeasurement.useMutation();
  const utils = trpc.useUtils();

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const hasData = Object.values(formData).some((v) => v !== "");
    if (!hasData) {
      toast.error("Por favor ingresa al menos una medida");
      return;
    }

    setIsLoading(true);
    try {
      await recordMeasurement.mutateAsync({
        weight: formData.weight ? parseFloat(formData.weight) : undefined,
        waist: formData.waist ? parseFloat(formData.waist) : undefined,
        hips: formData.hips ? parseFloat(formData.hips) : undefined,
        chest: formData.chest ? parseFloat(formData.chest) : undefined,
        arms: formData.arms ? parseFloat(formData.arms) : undefined,
        thighs: formData.thighs ? parseFloat(formData.thighs) : undefined,
        bodyFat: formData.bodyFat ? parseFloat(formData.bodyFat) : undefined,
      });

      toast.success("Medidas registradas exitosamente");
      setFormData({
        weight: "",
        waist: "",
        hips: "",
        chest: "",
        arms: "",
        thighs: "",
        bodyFat: "",
      });
      setShowForm(false);

      // Refetch measurements
      await utils.clientDashboard.getBodyMeasurements.invalidate();
      await utils.clientDashboard.getDashboardStats.invalidate();
    } catch (error) {
      toast.error("Error al registrar las medidas");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const latestMeasurement = measurements?.[0];

  return (
    <div className="space-y-6">
      {/* Current Measurements */}
      {latestMeasurement && (
        <Card className="bg-gray-900 border-yellow-600/30">
          <CardHeader>
            <CardTitle className="text-yellow-500 flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              ÚLTIMAS MEDIDAS
            </CardTitle>
            <CardDescription>
              Registradas el {new Date(latestMeasurement.date).toLocaleDateString("es-MX")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {latestMeasurement.weight && (
                <div className="p-3 bg-black rounded border border-yellow-600/20">
                  <p className="text-xs text-gray-400 mb-1">PESO</p>
                  <p className="text-2xl font-bold text-yellow-500">{latestMeasurement.weight}</p>
                  <p className="text-xs text-gray-500">kg</p>
                </div>
              )}
              {latestMeasurement.waist && (
                <div className="p-3 bg-black rounded border border-yellow-600/20">
                  <p className="text-xs text-gray-400 mb-1">CINTURA</p>
                  <p className="text-2xl font-bold text-yellow-500">{latestMeasurement.waist}</p>
                  <p className="text-xs text-gray-500">cm</p>
                </div>
              )}
              {latestMeasurement.chest && (
                <div className="p-3 bg-black rounded border border-yellow-600/20">
                  <p className="text-xs text-gray-400 mb-1">PECHO</p>
                  <p className="text-2xl font-bold text-yellow-500">{latestMeasurement.chest}</p>
                  <p className="text-xs text-gray-500">cm</p>
                </div>
              )}
              {latestMeasurement.arms && (
                <div className="p-3 bg-black rounded border border-yellow-600/20">
                  <p className="text-xs text-gray-400 mb-1">BRAZOS</p>
                  <p className="text-2xl font-bold text-yellow-500">{latestMeasurement.arms}</p>
                  <p className="text-xs text-gray-500">cm</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Add Measurements Form */}
      <Card className="bg-gray-900 border-yellow-600/30">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-yellow-500 flex items-center gap-2">
              <Plus className="w-5 h-5" />
              REGISTRAR NUEVAS MEDIDAS
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowForm(!showForm)}
              className="border-yellow-600/30 text-yellow-500 hover:bg-yellow-600/10"
            >
              {showForm ? "Cancelar" : "Agregar"}
            </Button>
          </div>
        </CardHeader>

        {showForm && (
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Peso (kg)
                  </label>
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="75.5"
                    value={formData.weight}
                    onChange={(e) => handleInputChange("weight", e.target.value)}
                    className="bg-black border-yellow-600/30 text-white placeholder-gray-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Cintura (cm)
                  </label>
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="85"
                    value={formData.waist}
                    onChange={(e) => handleInputChange("waist", e.target.value)}
                    className="bg-black border-yellow-600/30 text-white placeholder-gray-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Cadera (cm)
                  </label>
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="95"
                    value={formData.hips}
                    onChange={(e) => handleInputChange("hips", e.target.value)}
                    className="bg-black border-yellow-600/30 text-white placeholder-gray-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Pecho (cm)
                  </label>
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="100"
                    value={formData.chest}
                    onChange={(e) => handleInputChange("chest", e.target.value)}
                    className="bg-black border-yellow-600/30 text-white placeholder-gray-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Brazos (cm)
                  </label>
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="32"
                    value={formData.arms}
                    onChange={(e) => handleInputChange("arms", e.target.value)}
                    className="bg-black border-yellow-600/30 text-white placeholder-gray-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Muslos (cm)
                  </label>
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="55"
                    value={formData.thighs}
                    onChange={(e) => handleInputChange("thighs", e.target.value)}
                    className="bg-black border-yellow-600/30 text-white placeholder-gray-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Grasa Corporal (%)
                  </label>
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="15"
                    value={formData.bodyFat}
                    onChange={(e) => handleInputChange("bodyFat", e.target.value)}
                    className="bg-black border-yellow-600/30 text-white placeholder-gray-500"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-yellow-600 hover:bg-yellow-700 text-black font-bold"
              >
                {isLoading ? "Guardando..." : "GUARDAR MEDIDAS"}
              </Button>
            </form>
          </CardContent>
        )}
      </Card>

      {/* Measurements History */}
      {measurements && measurements.length > 0 && (
        <Card className="bg-gray-900 border-yellow-600/30">
          <CardHeader>
            <CardTitle className="text-yellow-500">HISTORIAL DE MEDIDAS</CardTitle>
            <CardDescription>{measurements.length} registros</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {measurements.map((measurement, idx) => (
                <div
                  key={idx}
                  className="p-3 bg-black rounded border border-yellow-600/20 text-sm"
                >
                  <p className="text-yellow-500 font-semibold">
                    {new Date(measurement.date).toLocaleDateString("es-MX")}
                  </p>
                  <p className="text-gray-400 text-xs mt-1">
                    {[
                      measurement.weight && `Peso: ${measurement.weight}kg`,
                      measurement.waist && `Cintura: ${measurement.waist}cm`,
                      measurement.chest && `Pecho: ${measurement.chest}cm`,
                    ]
                      .filter(Boolean)
                      .join(" • ")}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
