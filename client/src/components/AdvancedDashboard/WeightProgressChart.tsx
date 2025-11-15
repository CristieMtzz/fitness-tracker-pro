import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Card } from "@/components/ui/card";

interface WeightData {
  date: string;
  weight: number;
}

interface WeightProgressChartProps {
  data: WeightData[];
}

export function WeightProgressChart({ data }: WeightProgressChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card className="bg-black border border-[#D4AF37]/20 p-6">
        <h3 className="text-lg font-bold text-[#D4AF37] mb-4">PROGRESO DE PESO (ÚLTIMOS 90 DÍAS)</h3>
        <div className="h-64 flex items-center justify-center text-gray-400">
          No hay datos de peso registrados
        </div>
      </Card>
    );
  }

  const minWeight = Math.min(...data.map((d) => d.weight));
  const maxWeight = Math.max(...data.map((d) => d.weight));
  const avgWeight = (data.reduce((sum, d) => sum + d.weight, 0) / data.length).toFixed(1);
  const weightChange = (data[data.length - 1].weight - data[0].weight).toFixed(1);

  return (
    <Card className="bg-black border border-[#D4AF37]/20 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-[#D4AF37]">PROGRESO DE PESO (ÚLTIMOS 90 DÍAS)</h3>
        <p className="text-gray-400 text-sm mt-1">Evolución de tu peso corporal</p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/20 rounded p-3">
          <p className="text-xs text-gray-400">Peso Actual</p>
          <p className="text-xl font-bold text-[#D4AF37]">{data[data.length - 1].weight} kg</p>
        </div>
        <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/20 rounded p-3">
          <p className="text-xs text-gray-400">Cambio</p>
          <p className={`text-xl font-bold ${parseFloat(weightChange) < 0 ? "text-green-400" : "text-red-400"}`}>
            {parseFloat(weightChange) > 0 ? "+" : ""}{weightChange} kg
          </p>
        </div>
        <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/20 rounded p-3">
          <p className="text-xs text-gray-400">Promedio</p>
          <p className="text-xl font-bold text-[#D4AF37]">{avgWeight} kg</p>
        </div>
        <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/20 rounded p-3">
          <p className="text-xs text-gray-400">Rango</p>
          <p className="text-xl font-bold text-[#D4AF37]">{(maxWeight - minWeight).toFixed(1)} kg</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#D4AF37/20" />
          <XAxis
            dataKey="date"
            stroke="#D4AF37"
            tick={{ fill: "#D4AF37", fontSize: 12 }}
            interval={Math.floor(data.length / 5)}
          />
          <YAxis stroke="#D4AF37" tick={{ fill: "#D4AF37", fontSize: 12 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1a1a1a",
              border: "1px solid #D4AF37",
              borderRadius: "4px",
            }}
            labelStyle={{ color: "#D4AF37" }}
            formatter={(value: any) => `${value} kg`}
          />
          <Line
            type="monotone"
            dataKey="weight"
            stroke="#D4AF37"
            dot={{ fill: "#D4AF37", r: 4 }}
            activeDot={{ r: 6 }}
            strokeWidth={2}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}
