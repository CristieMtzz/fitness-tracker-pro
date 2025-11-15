import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Card } from "@/components/ui/card";

interface ClientData {
  clientName: string;
  value: number;
}

interface ClientsComparisonChartProps {
  data: ClientData[];
  metric: "weight" | "volume" | "strength";
  title: string;
}

export function ClientsComparisonChart({ data, metric, title }: ClientsComparisonChartProps) {
  if (!data || data.length === 0) {
    return (
      <Card className="bg-black border border-[#D4AF37]/20 p-6">
        <h3 className="text-lg font-bold text-[#D4AF37] mb-4">{title}</h3>
        <div className="h-64 flex items-center justify-center text-gray-400">
          No hay datos de clientes para comparar
        </div>
      </Card>
    );
  }

  const getMetricLabel = () => {
    switch (metric) {
      case "weight":
        return "kg";
      case "volume":
        return "kg";
      case "strength":
        return "kg";
      default:
        return "";
    }
  };

  const sortedData = [...data].sort((a, b) => b.value - a.value);

  return (
    <Card className="bg-black border border-[#D4AF37]/20 p-6">
      <div className="mb-4">
        <h3 className="text-lg font-bold text-[#D4AF37]">{title}</h3>
        <p className="text-gray-400 text-sm mt-1">Comparativa entre tus clientes</p>
      </div>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={sortedData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#D4AF37/20" />
          <XAxis dataKey="clientName" stroke="#D4AF37" tick={{ fill: "#D4AF37", fontSize: 12 }} />
          <YAxis stroke="#D4AF37" tick={{ fill: "#D4AF37", fontSize: 12 }} />
          <Tooltip
            contentStyle={{
              backgroundColor: "#1a1a1a",
              border: "1px solid #D4AF37",
              borderRadius: "4px",
            }}
            labelStyle={{ color: "#D4AF37" }}
            formatter={(value: any) => `${value} ${getMetricLabel()}`}
          />
          <Bar dataKey="value" fill="#D4AF37" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>

      <div className="mt-6 grid grid-cols-1 gap-2">
        {sortedData.map((client, index) => (
          <div key={index} className="flex justify-between items-center p-2 bg-[#D4AF37]/5 rounded">
            <span className="text-sm text-gray-300">{client.clientName}</span>
            <span className="font-bold text-[#D4AF37]">
              {client.value} {getMetricLabel()}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}
