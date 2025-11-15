import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar } from "recharts";

interface ProgressChartsProps {
  measurements: any[];
}

export default function ProgressCharts({ measurements }: ProgressChartsProps) {
  if (!measurements || measurements.length === 0) {
    return (
      <Card className="bg-gray-900 border-yellow-600/30">
        <CardHeader>
          <CardTitle className="text-yellow-500">GRÁFICAS DE PROGRESO</CardTitle>
          <CardDescription>No hay datos suficientes para mostrar gráficas</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-gray-400">Registra al menos 2 medidas para ver el progreso.</p>
        </CardContent>
      </Card>
    );
  }

  // Prepare data for weight chart
  const weightData = measurements
    .filter((m) => m.weight)
    .reverse()
    .map((m) => ({
      date: new Date(m.date).toLocaleDateString("es-MX", {
        month: "short",
        day: "numeric",
      }),
      weight: m.weight,
    }));

  // Prepare data for measurements chart
  const measurementData = measurements
    .filter((m) => m.waist || m.chest || m.arms)
    .reverse()
    .map((m) => ({
      date: new Date(m.date).toLocaleDateString("es-MX", {
        month: "short",
        day: "numeric",
      }),
      waist: m.waist || 0,
      chest: m.chest || 0,
      arms: m.arms || 0,
    }));

  return (
    <div className="space-y-6">
      {/* Weight Progress Chart */}
      {weightData.length > 0 && (
        <Card className="bg-gray-900 border-yellow-600/30">
          <CardHeader>
            <CardTitle className="text-yellow-500">EVOLUCIÓN DE PESO</CardTitle>
            <CardDescription>Cambios en tu peso a lo largo del tiempo</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weightData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#D4AF37/20" />
                  <XAxis dataKey="date" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1F2937",
                      border: "1px solid #D4AF37",
                      borderRadius: "0.5rem",
                    }}
                    labelStyle={{ color: "#D4AF37" }}
                  />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="weight"
                    stroke="#D4AF37"
                    strokeWidth={2}
                    dot={{ fill: "#D4AF37", r: 4 }}
                    activeDot={{ r: 6 }}
                    name="Peso (kg)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Body Measurements Chart */}
      {measurementData.length > 0 && (
        <Card className="bg-gray-900 border-yellow-600/30">
          <CardHeader>
            <CardTitle className="text-yellow-500">MEDIDAS CORPORALES</CardTitle>
            <CardDescription>Evolución de cintura, pecho y brazos</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={measurementData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#D4AF37/20" />
                  <XAxis dataKey="date" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1F2937",
                      border: "1px solid #D4AF37",
                      borderRadius: "0.5rem",
                    }}
                    labelStyle={{ color: "#D4AF37" }}
                  />
                  <Legend />
                  <Bar dataKey="waist" fill="#D4AF37" name="Cintura (cm)" />
                  <Bar dataKey="chest" fill="#FCD34D" name="Pecho (cm)" />
                  <Bar dataKey="arms" fill="#F59E0B" name="Brazos (cm)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Statistics Summary */}
      <Card className="bg-gray-900 border-yellow-600/30">
        <CardHeader>
          <CardTitle className="text-yellow-500">RESUMEN DE PROGRESO</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {weightData.length > 1 && (
              <div className="p-4 bg-black rounded border border-yellow-600/20">
                <p className="text-sm text-gray-400 mb-2">CAMBIO DE PESO</p>
                <p className="text-2xl font-bold text-yellow-500">
                  {(
                    parseFloat(weightData[weightData.length - 1].weight) -
                    parseFloat(weightData[0].weight)
                  ).toFixed(1)}{" "}
                  kg
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  De {weightData[0].weight} kg a {weightData[weightData.length - 1].weight} kg
                </p>
              </div>
            )}

            {measurements.length > 0 && (
              <div className="p-4 bg-black rounded border border-yellow-600/20">
                <p className="text-sm text-gray-400 mb-2">TOTAL DE REGISTROS</p>
                <p className="text-2xl font-bold text-yellow-500">{measurements.length}</p>
                <p className="text-xs text-gray-500 mt-1">mediciones realizadas</p>
              </div>
            )}

            {measurements.length > 0 && (
              <div className="p-4 bg-black rounded border border-yellow-600/20">
                <p className="text-sm text-gray-400 mb-2">ÚLTIMA MEDICIÓN</p>
                <p className="text-2xl font-bold text-yellow-500">
                  {new Date(measurements[0].date).toLocaleDateString("es-MX", {
                    month: "short",
                    day: "numeric",
                  })}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {Math.floor(
                    (new Date().getTime() - new Date(measurements[0].date).getTime()) /
                      (1000 * 60 * 60 * 24)
                  )}{" "}
                  días atrás
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
