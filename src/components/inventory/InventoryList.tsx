import InventoryCard from "@/components/inventory/InventoryCard";
import InventoryFilters, { type FilterState } from "@/components/inventory/InventoryFilters";
import { Card, CardContent } from "@/components/ui/card";
import { useItems } from "@/contexts/items-context";
import { useMemo, useState } from "react";

function InventoryList() {
  const { items, isLoading, error } = useItems();
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    status: "all",
    sortBy: "name",
    sortOrder: "asc",
  });

  // Filter and sort items
  const filteredItems = useMemo(() => {
    if (!items) return [];

    const filtered = items.filter((item) => {
      // Search filter - search in name, brand, category, variant
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const searchableFields = [
          item.name?.toLowerCase() || "",
          item.brand?.toLowerCase() || "",
          item.category?.toLowerCase() || "",
          item.variant?.toLowerCase() || "",
        ];

        if (!searchableFields.some((field) => field.includes(searchLower))) {
          return false;
        }
      }

      // Status filter
      if (filters.status !== "all") {
        const status = getItemStatus(item.quantity);
        const statusMap = {
          "in-stock": "In Stock",
          "low-stock": "Low Stock",
          "out-of-stock": "Out of Stock",
        };
        if (status !== statusMap[filters.status as keyof typeof statusMap]) {
          return false;
        }
      }

      return true;
    });

    // Sort items
    filtered.sort((a, b) => {
      let aValue: string | number;
      let bValue: string | number;

      switch (filters.sortBy) {
        case "name":
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case "quantity":
          aValue = a.quantity;
          bValue = b.quantity;
          break;
        case "price":
          aValue = a.price;
          bValue = b.price;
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
  }, [items, filters]);

  function getItemStatus(quantity: number) {
    if (quantity <= 0) {
      return "Out of Stock";
    } else if (quantity < 6) {
      return "Low Stock";
    } else {
      return "In Stock";
    }
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <InventoryFilters filters={filters} onFiltersChange={setFilters} />

      {/* Inventory Items */}
      <div className="space-y-4">
        {isLoading ? (
          <Card className="border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800">
            <CardContent className="p-8 text-center">
              <p className="text-gray-500 dark:text-slate-400">Nagloload ang mga items...</p>
            </CardContent>
          </Card>
        ) : error ? (
          <Card className="border border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
            <CardContent className="p-8 text-center">
              <p className="text-red-500 dark:text-red-400">
                May error na nangyari sa pag-load ng mga items.
              </p>
            </CardContent>
          </Card>
        ) : filteredItems.length === 0 ? (
          <Card className="border border-gray-200 bg-white dark:border-slate-700 dark:bg-slate-800">
            <CardContent className="p-8 text-center">
              <p className="text-gray-600 dark:text-slate-400">
                {filters.search || filters.status !== "all"
                  ? "Walang nakitang produkto na tumugma sa inyong filter."
                  : "Walang nakitang produkto."}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredItems.map((item) => (
            <InventoryCard key={item.id} item={item} />
          ))
        )}
      </div>
    </div>
  );
}

export default InventoryList;
