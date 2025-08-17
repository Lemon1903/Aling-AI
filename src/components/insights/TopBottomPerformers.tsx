import { TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Product {
  name: string;
  sales: number;
  revenue: number;
}

interface TopBottomPerformersProps {
  products: Product[];
  theme: string;
}

export function TopBottomPerformers({ products, theme }: TopBottomPerformersProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Card
        className={cn(
          "border",
          theme === "dark" ? "border-[var(--color-insights-green-border-dark)] bg-[var(--color-insights-green-bg-dark)]/20" : "border-[var(--color-insights-green-border-light)] bg-[var(--color-insights-green-bg-light)]",
        )}
      >
        <CardHeader>
          <CardTitle
            className={cn(
              "flex items-center gap-2",
              theme === "dark" ? "text-[var(--color-insights-green-dark)]" : "text-[var(--color-insights-green-text-light)]",
            )}
          >
            <TrendingUp className="h-5 w-5" />
            Patok na Paninda
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {products.slice(0, 3).map((item, index) => (
            <div
              key={item.name}
              className={cn(
                "flex items-center justify-between rounded-lg p-3",
                theme === "dark" ? "bg-[var(--color-insights-slate-bg-dark)]" : "bg-white",
              )}
            >
              <div className="flex items-center gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-insights-green-accent)] text-sm font-bold text-white">
                  {index + 1}
                </div>
                <span
                  className={cn(
                    "font-medium",
                    theme === "dark" ? "text-[var(--color-insights-green-text-dark)]" : "text-[var(--color-insights-green-text-light)]",
                  )}
                >
                  {item.name}
                </span>
              </div>
              <div className="text-right">
                <p
                  className={cn(
                    "font-semibold",
                    theme === "dark" ? "text-[var(--color-insights-green-text-dark)]" : "text-[var(--color-insights-green-text-light)]",
                  )}
                >
                  {item.sales} pcs
                </p>
                <p
                  className={cn("text-sm", theme === "dark" ? "text-[var(--color-insights-green-light)]" : "text-[var(--color-insights-green-light)]")}
                >
                  ₱{item.revenue}
                </p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card
        className={cn(
          "border",
          theme === "dark" ? "border-[var(--color-insights-red-border-dark)] bg-[var(--color-insights-red-bg-dark)]/20" : "border-[var(--color-insights-red-border-light)] bg-[var(--color-insights-red-bg-light)]",
        )}
      >
        <CardHeader>
          <CardTitle
            className={cn(
              "flex items-center gap-2",
              theme === "dark" ? "text-[var(--color-insights-red-dark)]" : "text-[var(--color-insights-red-text-light)]",
            )}
          >
            <TrendingDown className="h-5 w-5" />
            Mabagal na Benta
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {products
            .slice(-3)
            .reverse()
            .map((item, index) => (
              <div
                key={item.name}
                className={cn(
                  "flex items-center justify-between rounded-lg p-3",
                  theme === "dark" ? "bg-[var(--color-insights-slate-bg-dark)]" : "bg-white",
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-insights-red-accent)] text-sm font-bold text-white">
                    {index + 1}
                  </div>
                  <span
                    className={cn(
                      "font-medium",
                      theme === "dark" ? "text-[var(--color-insights-red-text-dark)]" : "text-[var(--color-insights-red-text-light)]",
                    )}
                  >
                    {item.name}
                  </span>
                </div>
                <div className="text-right">
                  <p
                    className={cn(
                      "font-semibold",
                      theme === "dark" ? "text-[var(--color-insights-red-text-dark)]" : "text-[var(--color-insights-red-text-light)]",
                    )}
                  >
                    {item.sales} pcs
                  </p>
                  <p className={cn("text-sm", theme === "dark" ? "text-[var(--color-insights-red-light)]" : "text-[var(--color-insights-red-light)]")}>
                    ₱{item.revenue}
                  </p>
                </div>
              </div>
            ))}
        </CardContent>
      </Card>
    </div>
  );
}
