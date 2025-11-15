import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface StrengthProgressChartProps {
  data: Array<{
    exerciseName: string;
    history: Array<{ date: string; weight: number }>;
  }>;
}

export function StrengthProgressChart({ data }: StrengthProgressChartProps) {
  const colors = [
    { border: 'rgb(147, 51, 234)', bg: 'rgba(147, 51, 234, 0.1)' },
    { border: 'rgb(59, 130, 246)', bg: 'rgba(59, 130, 246, 0.1)' },
    { border: 'rgb(16, 185, 129)', bg: 'rgba(16, 185, 129, 0.1)' },
    { border: 'rgb(245, 158, 11)', bg: 'rgba(245, 158, 11, 0.1)' },
  ];

  // Get all unique dates
  const allDates = Array.from(
    new Set(
      data.flatMap(exercise => exercise.history.map(h => h.date))
    )
  ).sort();

  const chartData = {
    labels: allDates.map(date => 
      new Date(date).toLocaleDateString('es-ES', { month: 'short', day: 'numeric' })
    ),
    datasets: data.slice(0, 4).map((exercise, index) => ({
      label: exercise.exerciseName,
      data: allDates.map(date => {
        const point = exercise.history.find(h => h.date === date);
        return point ? point.weight : null;
      }),
      borderColor: colors[index].border,
      backgroundColor: colors[index].bg,
      tension: 0.4,
      pointRadius: 4,
      pointHoverRadius: 6,
      spanGaps: true,
    })),
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          padding: 15,
          font: {
            size: 11,
          },
        },
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        callbacks: {
          label: function(context: any) {
            return `${context.dataset.label}: ${context.parsed.y} kg`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: false,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          callback: function(value: any) {
            return value + ' kg';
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

  if (data.length === 0 || data.every(d => d.history.length === 0)) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400">
        <p>No hay datos de progreso disponibles</p>
      </div>
    );
  }

  return <Line data={chartData} options={options} />;
}

