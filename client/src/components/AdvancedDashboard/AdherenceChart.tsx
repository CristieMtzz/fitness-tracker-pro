import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from "recharts";
import { Card } from "@/components/ui/card";

interface AdherenceChartProps {
  adherence: number;
  completed: number;
  planned: number;
}

export function AdherenceChart({ adherence, completed, planned }: AdherenceChartProps) {
  const data = [
    { name: "Completados", value: completed },
    { name: "Faltantes", value: Math.max(0, planned - completed) },
  ];

  const COLORS = ["#D4AF37", "#333333"];

  return (
    <Card className="bg-black border border-[#D4AF37]/20 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-[#D4AF37]">ADHERENCIA (ÚLTIMOS 30 DÍAS)</h3>
        <p className="text-gray-400 text-sm mt-1">Entrenamientos completados vs planeados</p>
      </div>

      <div className="flex items-center justify-between">
        <div className="w-2/3">
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1a1a1a",
                  border: "1px solid #D4AF37",
                  borderRadius: "4px",
                }}
                labelStyle={{ color: "#D4AF37" }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="w-1/3 flex flex-col justify-center items-center gap-4">
          <div className="text-center">
            <p className="text-4xl font-bold text-[#D4AF37]">{adherence}%</p>
            <p className="text-gray-400 text-sm mt-2">Adherencia</p>
          </div>
          <div className="border-t border-[#D4AF37]/20 w-full pt-4">
            <p className="text-sm text-gray-400">
              <span className="text-[#D4AF37] font-bold">{completed}</span> / {planned} entrenamientos
            </p>
          </div>
        </div>
      </div>
    </Card>
  );
}
