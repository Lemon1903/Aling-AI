"use client";

import { Receipt } from "lucide-react";
import { useMemo, useState } from "react";

import TransactionFilters, {
  type TransactionFilterState,
} from "@/components/inventory/TransactionFilters";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useTransactions } from "@/contexts/transaction-context";
import type { TransactionDisplay } from "@/types/global";

export default function TransactionTable() {
  const [filters, setFilters] = useState<TransactionFilterState>({
    search: "",
    mode: "all",
    sortBy: "date",
    sortOrder: "desc",
  });

  const { transactions } = useTransactions();

  const transactionDisplayItems = useMemo(() => {
    if (transactions) {
      const transactionItems: TransactionDisplay[] = [];
      transactions.forEach((transaction) => {
        const items = transaction.items.map((item) => ({
          ...item,
          mode: transaction.mode,
          createdAt: transaction.createdAt,
          operation: transaction.operation, // Add operation to display items
        }));
        transactionItems.push(...items);
      });
      return transactionItems;
    }
  }, [transactions]);

  // Filter and sort transactions
  const filteredTransactions = useMemo(() => {
    if (!transactionDisplayItems) return [];

    const filtered = transactionDisplayItems.filter((transaction) => {
      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        if (
          !transaction.name.toLowerCase().includes(searchLower) &&
          transaction.brand &&
          !transaction.brand.toLowerCase().includes(searchLower) &&
          transaction.category &&
          !transaction.category.toLowerCase().includes(searchLower) &&
          transaction.variant &&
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
          aValue = a.sellingPrice;
          bValue = b.sellingPrice;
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
          aValue = new Date(a.createdAt).getTime();
          bValue = new Date(b.createdAt).getTime();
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
  }, [transactionDisplayItems, filters]);

  return (
    <div className="space-y-6">
      {/* Transaction Filters */}
      <TransactionFilters filters={filters} onFiltersChange={setFilters} />

      {/* Transaction Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-gray-800 dark:text-white">
            <Receipt className="h-5 w-5" />
            Transaction History ({filteredTransactions.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredTransactions.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-gray-600 dark:text-slate-400">
                {filters.search || filters.mode !== "all"
                  ? "No transactions found matching your filters."
                  : "No transactions available."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table className="w-full">
                <TableHeader>
                  <TableRow>
                    <TableHead>Brand</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Buying Price</TableHead>
                    <TableHead>Selling Price</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Variant</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Mode</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransactions.map((transaction, index) => (
                    <TableRow
                      key={`${transaction.id}-${index}`}
                      className="border-gray-100 dark:border-slate-700"
                    >
                      <TableCell>{transaction.brand ?? "--"}</TableCell>
                      <TableCell>{transaction.category ?? "--"}</TableCell>
                      <TableCell>{transaction.name}</TableCell>
                      <TableCell className="text-yellow-600 dark:text-yellow-400">
                        ₱{transaction.buyingPrice}
                      </TableCell>
                      <TableCell className="text-green-600 dark:text-green-400">
                        ₱{transaction.sellingPrice}
                      </TableCell>
                      <TableCell className="text-blue-600 dark:text-blue-400">
                        {transaction.quantity}
                      </TableCell>
                      <TableCell>{transaction.variant ?? "--"}</TableCell>
                      <TableCell className="font-semibold text-green-600 dark:text-green-400">
                        ₱{transaction.totalPrice}
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            transaction.mode === "live"
                              ? "border-red-200 bg-red-100 text-red-800 dark:border-red-500/50 dark:bg-red-900/30 dark:text-red-300"
                              : "border-gray-200 bg-gray-100 text-gray-700 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300"
                          }
                        >
                          {transaction.mode === "live" ? "Live" : "Normal"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={
                            transaction.operation === "add"
                              ? "border-blue-200 bg-blue-100 text-blue-800 dark:border-blue-500/50 dark:bg-blue-900/30 dark:text-blue-300"
                              : "border-green-200 bg-green-100 text-green-800 dark:border-green-500/50 dark:bg-green-900/30 dark:text-green-300"
                          }
                        >
                          {transaction.operation === "add" ? "Restock" : "Sold"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {transaction.createdAt.toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
