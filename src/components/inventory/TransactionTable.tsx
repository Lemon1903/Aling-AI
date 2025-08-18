"use client";

import { Receipt } from "lucide-react";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTheme } from "@/contexts/theme-context";
import { cn } from "@/lib/utils";

import TransactionFilters, { type TransactionFilterState } from "./TransactionFilters";

interface TransactionItem {
  id: string;
  brand: string;
  category: string;
  name: string;
  price: number;
  quantity: number;
  size: string | null;
  totalPrice: number;
  variant: string;
  mode: "live" | "normal";
  createdAt: Date | { seconds: number; nanoseconds: number };
}

interface TransactionTableProps {
  transactions: TransactionItem[];
}

export default function TransactionTable({ transactions }: TransactionTableProps) {
  const { theme } = useTheme();
  const [filters, setFilters] = useState<TransactionFilterState>({
    search: "",
    mode: "all",
    sortBy: "date",
    sortOrder: "desc",
  });

  // Filter and sort transactions
  const filteredTransactions = useMemo(() => {
    if (!transactions) return [];

    const filtered = transactions.filter((transaction) => {
      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        if (
          !transaction.name.toLowerCase().includes(searchLower) &&
          !transaction.brand.toLowerCase().includes(searchLower) &&
          !transaction.category.toLowerCase().includes(searchLower) &&
          !transaction.variant.toLowerCase().includes(searchLower)
        ) {
          return false;
        }
      }

      // Mode filter
      if (filters.mode !== "all") {
        if (transaction.mode !== filters.mode) {
          return false;
        }
      }

      return true;
    });

    // Sort transactions
    filtered.sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (filters.sortBy) {
        case "name":
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case "price":
          aValue = a.price;
          bValue = b.price;
          break;
        case "quantity":
          aValue = a.quantity;
          bValue = b.quantity;
          break;
        case "total":
          aValue = a.totalPrice;
          bValue = b.totalPrice;
          break;
        case "date":
          aValue = a.createdAt
            ? typeof a.createdAt === "object" && "seconds" in a.createdAt
              ? a.createdAt.seconds
              : new Date(a.createdAt).getTime()
            : 0;
          bValue = b.createdAt
            ? typeof b.createdAt === "object" && "seconds" in b.createdAt
              ? b.createdAt.seconds
              : new Date(b.createdAt).getTime()
            : 0;
          break;
        default:
          return 0;
      }

      if (filters.sortOrder === "desc") {
        [aValue, bValue] = [bValue, aValue];
      }

      if (typeof aValue === "string" && typeof bValue === "string") {
        return aValue.localeCompare(bValue);
      }
      return (aValue as number) - (bValue as number);
    });

    return filtered;
  }, [transactions, filters]);

  return (
    <div className="space-y-6">
      {/* Transaction Filters */}
      <TransactionFilters filters={filters} onFiltersChange={setFilters} />

      {/* Transaction Table */}
      <Card
        className={cn(
          "border",
          theme === "dark" ? "border-slate-700 bg-slate-800" : "border-gray-200 bg-white",
        )}
      >
        <CardHeader>
          <CardTitle
            className={cn(
              "flex items-center gap-2",
              theme === "dark" ? "text-white" : "text-gray-800",
            )}
          >
            <Receipt className="h-5 w-5" />
            Transaction History ({filteredTransactions.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredTransactions.length === 0 ? (
            <div className="p-8 text-center">
              <p className={cn(theme === "dark" ? "text-slate-400" : "text-gray-600")}>
                {filters.search || filters.mode !== "all"
                  ? "No transactions found matching your filters."
                  : "No transactions available."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr
                    className={cn(
                      "border-b",
                      theme === "dark" ? "border-slate-600" : "border-gray-200",
                    )}
                  >
                    <th
                      className={cn(
                        "p-3 text-left",
                        theme === "dark" ? "text-slate-300" : "text-gray-700",
                      )}
                    >
                      Brand
                    </th>
                    <th
                      className={cn(
                        "p-3 text-left",
                        theme === "dark" ? "text-slate-300" : "text-gray-700",
                      )}
                    >
                      Category
                    </th>
                    <th
                      className={cn(
                        "p-3 text-left",
                        theme === "dark" ? "text-slate-300" : "text-gray-700",
                      )}
                    >
                      Name
                    </th>
                    <th
                      className={cn(
                        "p-3 text-left",
                        theme === "dark" ? "text-slate-300" : "text-gray-700",
                      )}
                    >
                      Price
                    </th>
                    <th
                      className={cn(
                        "p-3 text-left",
                        theme === "dark" ? "text-slate-300" : "text-gray-700",
                      )}
                    >
                      Quantity
                    </th>
                    <th
                      className={cn(
                        "p-3 text-left",
                        theme === "dark" ? "text-slate-300" : "text-gray-700",
                      )}
                    >
                      Variant
                    </th>
                    <th
                      className={cn(
                        "p-3 text-left",
                        theme === "dark" ? "text-slate-300" : "text-gray-700",
                      )}
                    >
                      Total
                    </th>
                    <th
                      className={cn(
                        "p-3 text-left",
                        theme === "dark" ? "text-slate-300" : "text-gray-700",
                      )}
                    >
                      Mode
                    </th>
                    <th
                      className={cn(
                        "p-3 text-left",
                        theme === "dark" ? "text-slate-300" : "text-gray-700",
                      )}
                    >
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((transaction, index) => (
                    <tr
                      key={`${transaction.id}-${index}`}
                      className={cn(
                        "border-b",
                        theme === "dark" ? "border-slate-700" : "border-gray-100",
                      )}
                    >
                      <td
                        className={cn("p-3", theme === "dark" ? "text-slate-300" : "text-gray-700")}
                      >
                        {transaction.brand}
                      </td>
                      <td
                        className={cn("p-3", theme === "dark" ? "text-slate-300" : "text-gray-700")}
                      >
                        {transaction.category}
                      </td>
                      <td
                        className={cn("p-3", theme === "dark" ? "text-slate-300" : "text-gray-700")}
                      >
                        {transaction.name}
                      </td>
                      <td
                        className={cn(
                          "p-3",
                          theme === "dark" ? "text-green-400" : "text-green-600",
                        )}
                      >
                        ₱{transaction.price}
                      </td>
                      <td
                        className={cn("p-3", theme === "dark" ? "text-blue-400" : "text-blue-600")}
                      >
                        {transaction.quantity}
                      </td>
                      <td
                        className={cn("p-3", theme === "dark" ? "text-slate-300" : "text-gray-700")}
                      >
                        {transaction.variant}
                      </td>
                      <td
                        className={cn(
                          "p-3 font-semibold",
                          theme === "dark" ? "text-green-400" : "text-green-600",
                        )}
                      >
                        ₱{transaction.totalPrice}
                      </td>
                      <td className="p-3">
                        <Badge
                          className={cn(
                            transaction.mode === "live"
                              ? theme === "dark"
                                ? "border-red-500/50 bg-red-900/30 text-red-300"
                                : "border-red-200 bg-red-100 text-red-800"
                              : theme === "dark"
                                ? "border-gray-600 bg-gray-700 text-gray-300"
                                : "border-gray-200 bg-gray-100 text-gray-700",
                          )}
                        >
                          {transaction.mode === "live" ? "Live" : "Normal"}
                        </Badge>
                      </td>
                      <td
                        className={cn("p-3", theme === "dark" ? "text-slate-300" : "text-gray-700")}
                      >
                        {transaction.createdAt
                          ? new Date(
                              typeof transaction.createdAt === "object" &&
                              "seconds" in transaction.createdAt
                                ? transaction.createdAt.seconds * 1000
                                : transaction.createdAt,
                            ).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "N/A"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
