import { LucideIcon } from "lucide-react";

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  gradient?: "blue" | "green" | "purple" | "orange"; // Mantener por compatibilidad pero no usar
}

export function MetricCard({ title, value, icon: Icon }: MetricCardProps) {
  return (
    <div className="card-gold">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">{title}</h3>
        <div className="icon-gold w-12 h-12">
          <Icon className="w-6 h-6" />
        </div>
      </div>
      <p className="text-5xl font-bold text-[#D4AF37]">{value}</p>
    </div>
  );
}
