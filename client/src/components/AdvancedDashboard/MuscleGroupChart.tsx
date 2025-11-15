import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip } from "recharts";
import { Card } from "@/components/ui/card";

interface MuscleData {
  group: string;
  percentage: number;
}

interface MuscleGroupChartProps {
  data: MuscleData[];
}

export function MuscleGroupChart({ data }: MuscleGroupChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card className="bg-black border border-[#D4AF37]/20 p-6">
        <h3 className="text-lg font-bold text-[#D4AF37] mb-4">DISTRIBUCIÓN MUSCULAR</h3>
        <div className="h-64 flex items-center justify-center text-gray-400">
          No hay datos de distribución muscular
        </div>
      </Card>
    );
  }

  return (
    <Card className="bg-black border border-[#D4AF37]/20 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-[#D4AF37]">DISTRIBUCIÓN MUSCULAR (ÚLTIMOS 30 DÍAS)</h3>
        <p className="text-gray-400 text-sm mt-1">Porcentaje de trabajo por grupo muscular</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={data}>
              <PolarGrid stroke="#D4AF37/30" />
              <PolarAngleAxis dataKey="group" stroke="#D4AF37" tick={{ fill: "#D4AF37", fontSize: 11 }} />
              <PolarRadiusAxis stroke="#D4AF37" tick={{ fill: "#D4AF37", fontSize: 10 }} />
              <Radar name="Porcentaje" dataKey="percentage" stroke="#D4AF37" fill="#D4AF37" fillOpacity={0.3} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1a1a1a",
                  border: "1px solid #D4AF37",
                  borderRadius: "4px",
                }}
                labelStyle={{ color: "#D4AF37" }}
                formatter={(value: any) => `${value}%`}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="flex flex-col justify-center gap-2">
          {data.map((muscle, index) => (
            <div key={index} className="flex items-center justify-between p-2 bg-[#D4AF37]/5 rounded">
              <span className="text-sm text-gray-300">{muscle.group}</span>
              <div className="flex items-center gap-2">
                <div className="w-32 h-2 bg-[#D4AF37]/20 rounded overflow-hidden">
                  <div
                    className="h-full bg-[#D4AF37]"
                    style={{ width: `${muscle.percentage}%` }}
                  />
                </div>
                <span className="text-sm font-bold text-[#D4AF37] w-12 text-right">{muscle.percentage}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
