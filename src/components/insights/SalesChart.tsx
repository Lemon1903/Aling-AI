import { BarChart } from "lucide-react";
import {
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Product {
  name: string;
  sales: number;
  revenue: number;
}

interface SalesChartProps {
  products: Product[];
  theme: string;
}

export function SalesChart({ products, theme }: SalesChartProps) {
  return (
    <Card
      className={cn(
        "border backdrop-blur-sm",
        theme === "dark" ? "border-[var(--color-insights-slate-border-dark)] bg-[var(--color-insights-slate-bg-dark)]/70" : "border-[var(--color-insights-gray-border-light)] bg-white/70",
      )}
    >
      <CardHeader>
        <CardTitle
          className={cn(
            "flex items-center gap-2",
            theme === "dark" ? "text-[var(--color-insights-gray-text-dark)]" : "text-[var(--color-insights-gray-text-light)]",
          )}
        >
          <BarChart className="h-5 w-5" />
          Pinaka-mabentang Produkto (Ngayong Linggo)
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RechartsBarChart data={products}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip
                formatter={(value, name) => [
                  name === "sales" ? `${value} pcs` : `₱${value}`,
                  name === "sales" ? "Nabenta" : "Kita",
                ]}
              />
              <Bar dataKey="sales" fill={theme === "dark" ? "var(--color-insights-blue-dark)" : "var(--color-insights-purple-light)"} name="sales" />
            </RechartsBarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
