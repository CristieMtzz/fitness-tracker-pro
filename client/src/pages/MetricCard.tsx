import { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  gradient: "blue" | "green" | "purple" | "orange";
}

const gradientClasses = {
  blue: "from-blue-500 to-blue-600",
  green: "from-green-500 to-green-600",
  purple: "from-purple-500 to-purple-600",
  orange: "from-orange-500 to-orange-600",
};

export function MetricCard({ title, value, icon: Icon, gradient }: MetricCardProps) {
  return (
    <Card className={`bg-gradient-to-br ${gradientClasses[gradient]} text-white border-0 shadow-lg hover:shadow-xl transition-shadow`}>
      <div className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium opacity-90">{title}</h3>
          <Icon className="w-6 h-6 opacity-80" />
        </div>
        <p className="text-3xl font-bold">{value}</p>
      </div>
    </Card>
  );
}

