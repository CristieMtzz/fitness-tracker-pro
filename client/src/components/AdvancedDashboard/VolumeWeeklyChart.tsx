import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Card } from "@/components/ui/card";

interface VolumeData {
  week: string;
  volume: number;
}

interface VolumeWeeklyChartProps {
  data: VolumeData[];
}

export function VolumeWeeklyChart({ data }: VolumeWeeklyChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card className="bg-black border border-[#D4AF37]/20 p-6">
        <h3 className="text-lg font-bold text-[#D4AF37] mb-4">VOLUMEN SEMANAL (ÚLTIMAS 8 SEMANAS)</h3>
        <div className="h-64 flex items-center justify-center text-gray-400">
          No hay datos de volumen registrados
        </div>
      </Card>
    );
  }

  const maxVolume = Math.max(...data.map((d) => d.volume));
  const avgVolume = Math.round(data.reduce((sum, d) => sum + d.volume, 0) / data.length);
  const totalVolume = data.reduce((sum, d) => sum + d.volume, 0);

  return (
    <Card className="bg-black border border-[#D4AF37]/20 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-[#D4AF37]">VOLUMEN SEMANAL (ÚLTIMAS 8 SEMANAS)</h3>
        <p className="text-gray-400 text-sm mt-1">Volumen total de entrenamiento por semana</p>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/20 rounded p-3">
          <p className="text-xs text-gray-400">Volumen Total</p>
          <p className="text-xl font-bold text-[#D4AF37]">{totalVolume} kg</p>
        </div>
        <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/20 rounded p-3">
          <p className="text-xs text-gray-400">Promedio Semanal</p>
          <p className="text-xl font-bold text-[#D4AF37]">{avgVolume} kg</p>
        </div>
        <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/20 rounded p-3">
          <p className="text-xs text-gray-400">Semana Máxima</p>
          <p className="text-xl font-bold text-[#D4AF37]">{maxVolume} kg</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#D4AF37/20" />
          <XAxis
            dataKey="week"
            stroke="#D4AF37"
            tick={{ fill: "#D4AF37", fontSize: 12 }}
            interval={Math.floor(data.length / 4)}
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
          <Bar dataKey="volume" fill="#D4AF37" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
