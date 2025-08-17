import { ShoppingCart, Star, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface SalesData {
  summary: {
    totalRevenue: number;
    totalItems: number;
    salesTransactions: number;
  };
}

interface StatsCardsProps {
  salesData: SalesData;
  theme: string;
}

export function StatsCards({ salesData, theme }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
      <Card
        className={cn(
          theme === "dark" ? "border-[var(--color-insights-slate-border-dark)] bg-[var(--color-insights-slate-bg-dark)]" : "border-[var(--color-insights-gray-border-light)] bg-white",
        )}
      >
        <CardContent className="p-4 text-center">
          <TrendingUp
            className={cn(
              "mx-auto mb-2 h-8 w-8",
              theme === "dark" ? "text-[var(--color-insights-blue-dark)]" : "text-[var(--color-insights-blue-light)]",
            )}
          />
          <div
            className={cn(
              "text-2xl font-bold",
              theme === "dark" ? "text-[var(--color-insights-blue-text-dark)]" : "text-[var(--color-insights-blue-text-light)]",
            )}
          >
            ₱{salesData.summary.totalRevenue.toFixed(2)}
          </div>
          <div className={cn("text-sm", theme === "dark" ? "text-[var(--color-insights-blue-dark)]" : "text-[var(--color-insights-blue-light)]")}>
            Kabuuang Kita
          </div>
        </CardContent>
      </Card>

      <Card
        className={cn(
          theme === "dark" ? "border-[var(--color-insights-slate-border-dark)] bg-[var(--color-insights-slate-bg-dark)]" : "border-[var(--color-insights-gray-border-light)] bg-white",
        )}
      >
        <CardContent className="p-4 text-center">
          <ShoppingCart
            className={cn(
              "mx-auto mb-2 h-8 w-8",
              theme === "dark" ? "text-[var(--color-insights-green-dark)]" : "text-[var(--color-insights-green-light)]",
            )}
          />
          <div
            className={cn(
              "text-2xl font-bold",
              theme === "dark" ? "text-[var(--color-insights-green-text-dark)]" : "text-[var(--color-insights-green-text-light)]",
            )}
          >
            {salesData.summary.totalItems}
          </div>
          <div className={cn("text-sm", theme === "dark" ? "text-[var(--color-insights-green-dark)]" : "text-[var(--color-insights-green-light)]")}>
            Kabuuang Nakita
          </div>
        </CardContent>
      </Card>

      <Card
        className={cn(
          theme === "dark" ? "border-[var(--color-insights-slate-border-dark)] bg-[var(--color-insights-slate-bg-dark)]" : "border-[var(--color-insights-gray-border-light)] bg-white",
        )}
      >
        <CardContent className="p-4 text-center">
          <Star
            className={cn(
              "mx-auto mb-2 h-8 w-8",
              theme === "dark" ? "text-[var(--color-insights-yellow-dark)]" : "text-[var(--color-insights-yellow-light)]",
            )}
          />
          <div
            className={cn(
              "text-2xl font-bold",
              theme === "dark" ? "text-[var(--color-insights-yellow-text-dark)]" : "text-[var(--color-insights-yellow-text-light)]",
            )}
          >
            {salesData.summary.salesTransactions}
          </div>
          <div className={cn("text-sm", theme === "dark" ? "text-[var(--color-insights-yellow-dark)]" : "text-[var(--color-insights-yellow-light)]")}>
            Mga Benta Ngayon
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
