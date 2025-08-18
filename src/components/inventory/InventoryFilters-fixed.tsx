"use client";

import { Filter, Search, X } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTheme } from "@/contexts/theme-context";
import { cn } from "@/lib/utils";

export interface FilterState {
  search: string;
  status: "all" | "in-stock" | "low-stock" | "out-of-stock";
  sortBy: "name" | "quantity" | "price";
  sortOrder: "asc" | "desc";
}

interface InventoryFiltersProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
}

export default function InventoryFilters({ filters, onFiltersChange }: InventoryFiltersProps) {
  const { theme } = useTheme();
  const [showFilters, setShowFilters] = useState(false);

  const clearSearch = () => {
    onFiltersChange({ ...filters, search: "" });
  };

  const resetFilters = () => {
    onFiltersChange({
      search: "",
      status: "all",
      sortBy: "name",
      sortOrder: "asc",
    });
  };

  const hasActiveFilters =
    filters.search ||
    filters.status !== "all" ||
    filters.sortBy !== "name" ||
    filters.sortOrder !== "asc";

  return (
    <div className="space-y-4">
      {/* Search and Filter Toggle */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search
            className={cn(
              "absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2",
              theme === "dark" ? "text-slate-400" : "text-gray-400",
            )}
          />
          <Input
            placeholder="Search by name, brand, category..."
            value={filters.search}
            onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
            className={cn(
              "pr-10 pl-10",
              theme === "dark"
                ? "border-slate-600 bg-slate-700 text-white placeholder:text-slate-400"
                : "border-gray-300 bg-white text-gray-900 placeholder:text-gray-500",
            )}
          />
          {filters.search && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearSearch}
              className="absolute top-1/2 right-1 h-8 w-8 -translate-y-1/2 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
          className={cn(
            "border transition-colors duration-300",
            theme === "dark"
              ? "border-slate-600 bg-slate-700/50 text-slate-300 hover:bg-slate-600/70"
              : "border-purple-200 bg-purple-50/50 text-purple-700 hover:bg-purple-100",
          )}
        >
          <Filter className="mr-2 h-4 w-4" />
          Filters
          {hasActiveFilters && (
            <span
              className={cn(
                "ml-2 h-2 w-2 rounded-full",
                theme === "dark" ? "bg-purple-400" : "bg-purple-600",
              )}
            />
          )}
        </Button>
      </div>

      {/* Filter Options */}
      {showFilters && (
        <div
          className={cn(
            "rounded-lg border p-4",
            theme === "dark" ? "border-slate-700 bg-slate-800/50" : "border-gray-200 bg-gray-50/50",
          )}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label
                className={cn(
                  "mb-2 block text-sm font-medium",
                  theme === "dark" ? "text-slate-300" : "text-gray-700",
                )}
              >
                Status
              </label>
              <Select
                value={filters.status}
                onValueChange={(value: FilterState["status"]) =>
                  onFiltersChange({ ...filters, status: value })
                }
              >
                <SelectTrigger
                  className={cn(
                    theme === "dark"
                      ? "border-slate-600 bg-slate-700 text-white"
                      : "border-gray-300 bg-white text-gray-900",
                  )}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent
                  className={cn(
                    theme === "dark" ? "border-slate-600 bg-slate-800" : "border-gray-200 bg-white",
                  )}
                >
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="in-stock">May Stock</SelectItem>
                  <SelectItem value="low-stock">Mauubos Na</SelectItem>
                  <SelectItem value="out-of-stock">Ubos Na</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label
                className={cn(
                  "mb-2 block text-sm font-medium",
                  theme === "dark" ? "text-slate-300" : "text-gray-700",
                )}
              >
                Sort By
              </label>
              <Select
                value={filters.sortBy}
                onValueChange={(value: FilterState["sortBy"]) =>
                  onFiltersChange({ ...filters, sortBy: value })
                }
              >
                <SelectTrigger
                  className={cn(
                    theme === "dark"
                      ? "border-slate-600 bg-slate-700 text-white"
                      : "border-gray-300 bg-white text-gray-900",
                  )}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent
                  className={cn(
                    theme === "dark" ? "border-slate-600 bg-slate-800" : "border-gray-200 bg-white",
                  )}
                >
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="quantity">Quantity</SelectItem>
                  <SelectItem value="price">Price</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label
                className={cn(
                  "mb-2 block text-sm font-medium",
                  theme === "dark" ? "text-slate-300" : "text-gray-700",
                )}
              >
                Sort Order
              </label>
              <Select
                value={filters.sortOrder}
                onValueChange={(value: FilterState["sortOrder"]) =>
                  onFiltersChange({ ...filters, sortOrder: value })
                }
              >
                <SelectTrigger
                  className={cn(
                    theme === "dark"
                      ? "border-slate-600 bg-slate-700 text-white"
                      : "border-gray-300 bg-white text-gray-900",
                  )}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent
                  className={cn(
                    theme === "dark" ? "border-slate-600 bg-slate-800" : "border-gray-200 bg-white",
                  )}
                >
                  <SelectItem value="asc">Ascending</SelectItem>
                  <SelectItem value="desc">Descending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {hasActiveFilters && (
            <div className="mt-4 flex justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={resetFilters}
                className={cn(
                  theme === "dark"
                    ? "border-slate-600 text-slate-300 hover:bg-slate-700"
                    : "border-gray-300 text-gray-700 hover:bg-gray-50",
                )}
              >
                Reset Filters
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
