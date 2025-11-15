import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Card } from "@/components/ui/card";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface VolumeDataPoint {
  date: Date;
  volume: number;
}

interface VolumeChartProps {
  data: VolumeDataPoint[];
}

export function VolumeChart({ data }: VolumeChartProps) {
  // Group by week
  const weeklyData = data.reduce((acc, curr) => {
    const date = new Date(curr.date);
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay());
    const weekKey = weekStart.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
    
    if (!acc[weekKey]) {
      acc[weekKey] = 0;
    }
    acc[weekKey] += curr.volume;
    return acc;
  }, {} as Record<string, number>);

  const chartData = {
    labels: Object.keys(weeklyData).slice(-8), // Last 8 weeks
    datasets: [
      {
        label: 'Volumen Semanal (kg)',
        data: Object.values(weeklyData).slice(-8),
        backgroundColor: 'rgba(147, 51, 234, 0.8)',
        borderColor: 'rgb(147, 51, 234)',
        borderWidth: 1,
        borderRadius: 6,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        titleFont: {
          size: 14,
        },
        bodyFont: {
          size: 13,
        },
        callbacks: {
          label: function(context: any) {
            return 'Volumen: ' + context.parsed.y.toLocaleString() + ' kg';
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          callback: function(value: any) {
            return value.toLocaleString() + ' kg';
          },
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Volumen Semanal</h3>
      <div className="h-64">
        {data.length > 0 ? (
          <Bar data={chartData} options={options} />
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            No hay datos de volumen registrados
          </div>
        )}
      </div>
    </Card>
  );
}

