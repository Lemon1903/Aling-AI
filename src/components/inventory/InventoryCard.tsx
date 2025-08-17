"use client";

import { AlertTriangle, CheckCircle, Edit, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTheme } from "@/contexts/theme-context";
import { cn } from "@/lib/utils";
import type { Item } from "@/types/global";

interface InventoryCardProps {
  item: Item & { id?: string };
  onEdit: (item: Item & { id?: string }) => void;
}

export default function InventoryCard({ item, onEdit }: InventoryCardProps) {
  const { theme } = useTheme();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "In Stock":
        return <CheckCircle className="size-4 text-green-500" />;
      case "Low Stock":
        return <AlertTriangle className="size-4 text-yellow-500" />;
      case "Out of Stock":
        return <XCircle className="size-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      "In Stock": "bg-green-100 text-green-800 border-green-200",
      "Low Stock": "bg-yellow-100 text-yellow-800 border-yellow-200",
      "Out of Stock": "bg-red-100 text-red-800 border-red-200",
    };

    const darkVariants = {
      "In Stock": "bg-green-900/30 text-green-300 border-green-500/50",
      "Low Stock": "bg-yellow-900/30 text-yellow-300 border-yellow-500/50",
      "Out of Stock": "bg-red-900/30 text-red-300 border-red-500/50",
    };

    const labels = {
      "In Stock": "May Stock",
      "Low Stock": "Mauubos Na",
      "Out of Stock": "Ubos Na",
    };

    return (
      <Badge
        className={cn(
          "border",
          theme === "dark"
            ? darkVariants[status as keyof typeof darkVariants]
            : variants[status as keyof typeof variants],
        )}
      >
        {labels[status as keyof typeof labels]}
      </Badge>
    );
  };

  function getItemStatus(quantity: number) {
    if (quantity <= 0) {
      return "Out of Stock";
    } else if (quantity < 6) {
      return "Low Stock";
    } else {
      return "In Stock";
    }
  }

  const status = getItemStatus(item.quantity);

  return (
    <Card
      className={cn(
        "border backdrop-blur-sm transition-all duration-300 hover:shadow-md",
        theme === "dark"
          ? "border-slate-700 bg-slate-800/70 hover:bg-slate-800/90"
          : "border-gray-200 bg-white/70 hover:bg-white/90",
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="mb-2 flex items-center gap-2">
              {getStatusIcon(status)}
              <h3
                className={cn("font-semibold", theme === "dark" ? "text-white" : "text-gray-800")}
              >
                {item.name}
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
              <div>
                <p className={cn(theme === "dark" ? "text-slate-400" : "text-gray-600")}>Stock:</p>
                <p
                  className={cn(
                    "font-semibold",
                    theme === "dark" ? "text-cyan-300" : "text-purple-800",
                  )}
                >
                  {item.quantity} pcs
                </p>
              </div>
              <div>
                <p className={cn(theme === "dark" ? "text-slate-400" : "text-gray-600")}>
                  Min Stock:
                </p>
                <p
                  className={cn(
                    "font-semibold",
                    theme === "dark" ? "text-cyan-300" : "text-purple-800",
                  )}
                >
                  6 pcs
                </p>
              </div>
              <div>
                <p className={cn(theme === "dark" ? "text-slate-400" : "text-gray-600")}>Presyo:</p>
                <p
                  className={cn(
                    "font-semibold",
                    theme === "dark" ? "text-cyan-300" : "text-purple-800",
                  )}
                >
                  ₱{item.price}
                </p>
              </div>
              <div>
                <p className={cn(theme === "dark" ? "text-slate-400" : "text-gray-600")}>Status:</p>
                {getStatusBadge(status)}
              </div>
            </div>
          </div>

          <div className="ml-4 flex flex-col gap-2">
            <Button
              size="sm"
              variant="outline"
              className={cn(
                "border transition-colors duration-300",
                theme === "dark"
                  ? "border-slate-600 bg-slate-700/50 text-slate-300 hover:bg-slate-600/70 hover:text-white"
                  : "border-purple-200 bg-purple-50/50 text-purple-700 hover:bg-purple-100 hover:text-purple-800",
              )}
              onClick={() => onEdit(item)}
            >
              <Edit className="mr-1 h-4 w-4" />
              Edit
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
