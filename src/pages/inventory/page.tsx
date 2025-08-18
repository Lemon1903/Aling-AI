"use client";

import { collection, doc, onSnapshot, orderBy, query, updateDoc } from "firebase/firestore";
import { Package, Receipt } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import Header from "@/components/Header";
import EditItemDialog from "@/components/inventory/EditItemDialog";
import InventoryCard from "@/components/inventory/InventoryCard";
import InventoryFilters, { type FilterState } from "@/components/inventory/InventoryFilters";
import LiveModeBanner from "@/components/inventory/LiveModeBanner";
import TransactionTable from "@/components/inventory/TransactionTable";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTheme } from "@/contexts/theme-context";
import { useLiveMode } from "@/contexts/live/hooks";
import { itemConverter } from "@/converters/item-converter";
import useRealtimeData from "@/hooks/useRealtimeData";
import { db } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import type { Item } from "@/types/global";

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

export default function InventoryPage() {
  const { isLive, setIsLive } = useLiveMode();
  const { theme } = useTheme();
  const [editingItem, setEditingItem] = useState<(Item & { id?: string }) | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [filters, setFilters] = useState<FilterState>({
    search: "",
    status: "all",
    sortBy: "name",
    sortOrder: "asc",
  });
  const [editForm, setEditForm] = useState({
    name: "",
    quantity: 0,
    price: 0,
  });

  const {
    data: items,
    isLoading,
    error,
  } = useRealtimeData<Item>({
    collectionName: "items",
    converter: itemConverter,
  });

  // Load transactions data
  useEffect(() => {
    const q = query(collection(db, "transactions"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const transactionItems: TransactionItem[] = [];
      snapshot.docs.forEach((doc) => {
        const data = doc.data();
        if (data.items && Array.isArray(data.items)) {
          data.items.forEach(
            (item: {
              brand?: string;
              category?: string;
              name?: string;
              price?: number;
              quantity?: number;
              size?: string;
              variant?: string;
            }) => {
              transactionItems.push({
                id: doc.id,
                brand: item.brand || "N/A",
                category: item.category || "N/A",
                name: item.name || "N/A",
                price: item.price || 0,
                quantity: item.quantity || 0,
                size: item.size || null,
                totalPrice: (item.price || 0) * (item.quantity || 0),
                variant: item.variant || "N/A",
                mode: data.mode || "normal",
                createdAt: data.createdAt,
              });
            },
          );
        }
      });
      setTransactions(transactionItems);
    });
    return () => unsubscribe();
  }, []);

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
        
        if (!searchableFields.some(field => field.includes(searchLower))) {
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

  const handleEditClick = (item: Item & { id?: string }) => {
    setEditingItem(item);
    setEditForm({
      name: item.name,
      quantity: item.quantity,
      price: item.price,
    });
    setIsEditDialogOpen(true);
  };

  const handleEditSave = async () => {
    if (!editingItem?.id) return;

    try {
      const itemRef = doc(db, "items", editingItem.id);
      await updateDoc(itemRef, {
        name: editForm.name,
        quantity: editForm.quantity,
        price: editForm.price,
      });
      setIsEditDialogOpen(false);
      setEditingItem(null);
    } catch (error) {
      console.error("Error updating item:", error);
    }
  };

  const handleEditCancel = () => {
    setIsEditDialogOpen(false);
    setEditingItem(null);
    setEditForm({ name: "", quantity: 0, price: 0 });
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

  return (
    <div
      className={cn(
        "mb-36 min-h-screen",
        theme === "dark" ? "bg-background" : "bg-gradient-to-br from-gray-50 to-white",
      )}
    >
      <Header />

      {/* Live Mode Banner */}
      <LiveModeBanner isLive={isLive} onToggle={() => setIsLive(!isLive)} />

      {/* Main Content */}
      <main className="container mx-auto px-4 pt-12 pb-8">
        <div className="space-y-6">
          <Tabs defaultValue="inventory" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="inventory" className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                Inventory
              </TabsTrigger>
              <TabsTrigger value="transactions" className="flex items-center gap-2">
                <Receipt className="h-4 w-4" />
                Transactions
              </TabsTrigger>
            </TabsList>

            <TabsContent value="inventory" className="mt-6">
              <div className="space-y-6">
                {/* Filters */}
                <InventoryFilters filters={filters} onFiltersChange={setFilters} />

                {/* Inventory Items */}
                <div className="space-y-4">
                  {isLoading ? (
                    <Card
                      className={cn(
                        "border",
                        theme === "dark"
                          ? "border-slate-700 bg-slate-800"
                          : "border-gray-200 bg-white",
                      )}
                    >
                      <CardContent className="p-8 text-center">
                        <p className={cn(theme === "dark" ? "text-slate-400" : "text-gray-500")}>
                          Nagloload ang mga items...
                        </p>
                      </CardContent>
                    </Card>
                  ) : error ? (
                    <Card
                      className={cn(
                        "border",
                        theme === "dark"
                          ? "border-red-800 bg-red-900/20"
                          : "border-red-200 bg-red-50",
                      )}
                    >
                      <CardContent className="p-8 text-center">
                        <p className={cn(theme === "dark" ? "text-red-400" : "text-red-500")}>
                          May error na nangyari sa pag-load ng mga items.
                        </p>
                      </CardContent>
                    </Card>
                  ) : filteredItems.length === 0 ? (
                    <Card
                      className={cn(
                        "border",
                        theme === "dark"
                          ? "border-slate-700 bg-slate-800"
                          : "border-gray-200 bg-white",
                      )}
                    >
                      <CardContent className="p-8 text-center">
                        <p className={cn(theme === "dark" ? "text-slate-400" : "text-gray-600")}>
                          {filters.search || filters.status !== "all"
                            ? "Walang nakitang produkto na tumugma sa inyong filter."
                            : "Walang nakitang produkto."}
                        </p>
                      </CardContent>
                    </Card>
                  ) : (
                    filteredItems.map((item) => (
                      <InventoryCard key={item.id} item={item} onEdit={handleEditClick} />
                    ))
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="transactions" className="mt-6">
              <TransactionTable transactions={transactions} />
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Edit Item Dialog */}
      <EditItemDialog
        isOpen={isEditDialogOpen}
        item={editingItem}
        onClose={handleEditCancel}
        onSave={handleEditSave}
        editForm={editForm}
        onFormChange={setEditForm}
      />
    </div>
  );
}
