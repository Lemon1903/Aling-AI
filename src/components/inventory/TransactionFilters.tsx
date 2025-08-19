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

export interface TransactionFilterState {
  search: string;
  mode: "all" | "live" | "normal";
  sortBy: "name" | "price" | "quantity" | "total" | "date";
  sortOrder: "asc" | "desc";
}

interface TransactionFiltersProps {
  filters: TransactionFilterState;
  onFiltersChange: (filters: TransactionFilterState) => void;
}

export default function TransactionFilters({ filters, onFiltersChange }: TransactionFiltersProps) {
  const [showFilters, setShowFilters] = useState(false);

  const clearSearch = () => {
    onFiltersChange({ ...filters, search: "" });
  };

  const resetFilters = () => {
    onFiltersChange({
      search: "",
      mode: "all",
      sortBy: "date",
      sortOrder: "desc",
    });
  };

  const hasActiveFilters =
    filters.search ||
    filters.mode !== "all" ||
    filters.sortBy !== "date" ||
    filters.sortOrder !== "desc";

  return (
    <div className="space-y-4">
      {/* Search and Filter Toggle */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-slate-400" />
          <Input
            placeholder="Search transactions..."
            value={filters.search}
            onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
            className="border-gray-300 bg-white pr-10 pl-10 text-gray-900 placeholder:text-gray-500 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:placeholder:text-slate-400"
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
          className="border border-purple-200 bg-purple-50/50 text-purple-700 transition-colors duration-300 hover:bg-purple-100 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-300 dark:hover:bg-slate-600/70"
        >
          <Filter className="mr-2 h-4 w-4" />
          Filters
          {hasActiveFilters && (
            <span className="ml-2 h-2 w-2 rounded-full bg-purple-600 dark:bg-purple-400" />
          )}
        </Button>
      </div>

      {/* Filter Options */}
      {showFilters && (
        <div className="rounded-lg border border-gray-200 bg-gray-50/50 p-4 dark:border-slate-700 dark:bg-slate-800/50">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-300">
                Mode
              </label>
              <Select
                value={filters.mode}
                onValueChange={(value: TransactionFilterState["mode"]) =>
                  onFiltersChange({ ...filters, mode: value })
                }
              >
                <SelectTrigger className="border-gray-300 bg-white text-gray-900 dark:border-slate-600 dark:bg-slate-700 dark:text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-gray-200 bg-white dark:border-slate-600 dark:bg-slate-800">
                  <SelectItem value="all">All Modes</SelectItem>
                  <SelectItem value="live">Live</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-300">
                Sort By
              </label>
              <Select
                value={filters.sortBy}
                onValueChange={(value: TransactionFilterState["sortBy"]) =>
                  onFiltersChange({ ...filters, sortBy: value })
                }
              >
                <SelectTrigger className="border-gray-300 bg-white text-gray-900 dark:border-slate-600 dark:bg-slate-700 dark:text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-gray-200 bg-white dark:border-slate-600 dark:bg-slate-800">
                  <SelectItem value="name">Name</SelectItem>
                  <SelectItem value="price">Price</SelectItem>
                  <SelectItem value="quantity">Quantity</SelectItem>
                  <SelectItem value="total">Total</SelectItem>
                  <SelectItem value="date">Date</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-slate-300">
                Sort Order
              </label>
              <Select
                value={filters.sortOrder}
                onValueChange={(value: TransactionFilterState["sortOrder"]) =>
                  onFiltersChange({ ...filters, sortOrder: value })
                }
              >
                <SelectTrigger className="border-gray-300 bg-white text-gray-900 dark:border-slate-600 dark:bg-slate-700 dark:text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-gray-200 bg-white dark:border-slate-600 dark:bg-slate-800">
                  <SelectItem value="desc">Newest First</SelectItem>
                  <SelectItem value="asc">Oldest First</SelectItem>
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
                className="border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-700"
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
