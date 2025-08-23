"use client";

import { AlertTriangle, CheckCircle, Edit, XCircle } from "lucide-react";

import EditItemDialog from "@/components/inventory/EditItemDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useTheme } from "@/contexts/theme-context";
import { cn } from "@/lib/utils";
import type { Item } from "@/types/global";

export default function InventoryCard({ item }: { item: Item }) {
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
        "border-gray-200 bg-white/70 hover:bg-white/90",
        "dark:border-slate-700 dark:bg-slate-800/70 dark:hover:bg-slate-800/90",
      )}
    >
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="mb-2 flex items-center gap-2">
              {getStatusIcon(status)}
              <h3 className={cn("font-semibold text-gray-800 dark:text-white")}>{item.name}</h3>
            </div>

            <div className="grid grid-cols-2 gap-2 text-sm md:grid-cols-5">
              <div>
                <p className="text-gray-600 dark:text-slate-400">Stock:</p>
                <p className="font-semibold text-purple-800 dark:text-cyan-300">
                  {item.quantity} pcs
                </p>
              </div>
              <div>
                <p className="text-gray-600 dark:text-slate-400">Min Stock:</p>
                <p className="font-semibold text-purple-800 dark:text-cyan-300">6 pcs</p>
              </div>
              <div>
                <p className="text-gray-600 dark:text-slate-400">Presyo ng pagbili:</p>
                <p className="font-semibold text-purple-800 dark:text-cyan-300">
                  ₱{item.buyingPrice}
                </p>
              </div>
              <div>
                <p className="text-gray-600 dark:text-slate-400">Presyo ng pagbenta:</p>
                <p className="font-semibold text-purple-800 dark:text-cyan-300">
                  ₱{item.sellingPrice}
                </p>
              </div>
              <div>
                <p className="text-gray-600 dark:text-slate-400">Status:</p>
                {getStatusBadge(status)}
              </div>
            </div>
          </div>

          <div className="ml-4 flex flex-col gap-2">
            {/* Edit Item Dialog */}
            <EditItemDialog item={item}>
              <Button
                size="sm"
                variant="outline"
                className={cn(
                  "border transition-colors duration-300",
                  "border-purple-200 bg-purple-50/50 text-purple-700 hover:bg-purple-100 hover:text-purple-800",
                  "dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-300 dark:hover:bg-slate-600/70 dark:hover:text-white",
                )}
              >
                <Edit className="mr-1 h-4 w-4" />
                Edit
              </Button>
            </EditItemDialog>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
