"use client";

import { collection, doc, onSnapshot, orderBy, query, updateDoc } from "firebase/firestore";
import { AlertTriangle, CheckCircle, Edit, Package, Receipt, XCircle } from "lucide-react";
import { useEffect, useState } from "react";

import Header from "@/components/Header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
                size: item.size,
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

  return (
    <div
      className={cn(
        "mb-36 min-h-screen",
        theme === "dark" ? "bg-background" : "bg-gradient-to-br from-gray-50 to-white",
      )}
    >
      <Header />

      {/* Live Mode Banner */}
      <div className="pointer-events-none fixed top-0 left-0 z-50 flex w-full justify-center">
        <div
          className={cn(
            "pointer-events-auto mt-2 rounded-lg bg-gray-300 px-4 py-2 font-semibold text-gray-700 shadow-lg transition-all duration-300",
            isLive && "bg-green-600 text-white",
          )}
        >
          Live Mode: {isLive ? "ON" : "OFF"}
          <button
            className="ml-4 rounded border border-white/30 px-3 py-1 text-xs font-bold text-inherit transition-all duration-200 hover:scale-105"
            onClick={() => setIsLive(!isLive)}
          >
            Toggle
          </button>
        </div>
      </div>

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
                ) : items?.length === 0 ? (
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
                        Walang nakitang produkto.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  items?.map((item) => (
                    <Card
                      key={item.name}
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
                              {getStatusIcon(getItemStatus(item.quantity))}
                              <h3
                                className={cn(
                                  "font-semibold",
                                  theme === "dark" ? "text-white" : "text-gray-800",
                                )}
                              >
                                {item.name}
                              </h3>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
                              <div>
                                <p
                                  className={cn(
                                    theme === "dark" ? "text-slate-400" : "text-gray-600",
                                  )}
                                >
                                  Stock:
                                </p>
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
                                <p
                                  className={cn(
                                    theme === "dark" ? "text-slate-400" : "text-gray-600",
                                  )}
                                >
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
                                <p
                                  className={cn(
                                    theme === "dark" ? "text-slate-400" : "text-gray-600",
                                  )}
                                >
                                  Presyo:
                                </p>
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
                                <p
                                  className={cn(
                                    theme === "dark" ? "text-slate-400" : "text-gray-600",
                                  )}
                                >
                                  Status:
                                </p>
                                {getStatusBadge(getItemStatus(item.quantity))}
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
                              onClick={() => handleEditClick(item as Item & { id?: string })}
                            >
                              <Edit className="mr-1 h-4 w-4" />
                              Edit
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="transactions" className="mt-6">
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
                    Transaction History
                  </CardTitle>
                </CardHeader>
                <CardContent>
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
                        </tr>
                      </thead>
                      <tbody>
                        {transactions.map((transaction, index) => (
                          <tr
                            key={`${transaction.id}-${index}`}
                            className={cn(
                              "border-b",
                              theme === "dark" ? "border-slate-700" : "border-gray-100",
                            )}
                          >
                            <td
                              className={cn(
                                "p-3",
                                theme === "dark" ? "text-slate-300" : "text-gray-700",
                              )}
                            >
                              {transaction.brand}
                            </td>
                            <td
                              className={cn(
                                "p-3",
                                theme === "dark" ? "text-slate-300" : "text-gray-700",
                              )}
                            >
                              {transaction.category}
                            </td>
                            <td
                              className={cn(
                                "p-3",
                                theme === "dark" ? "text-slate-300" : "text-gray-700",
                              )}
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
                              className={cn(
                                "p-3",
                                theme === "dark" ? "text-blue-400" : "text-blue-600",
                              )}
                            >
                              {transaction.quantity}
                            </td>
                            <td
                              className={cn(
                                "p-3",
                                theme === "dark" ? "text-slate-300" : "text-gray-700",
                              )}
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
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Edit Item Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent
          className={cn(
            "border sm:max-w-md",
            theme === "dark" ? "border-slate-700 bg-slate-800" : "border-gray-200 bg-white",
          )}
        >
          <DialogHeader>
            <DialogTitle className={cn(theme === "dark" ? "text-white" : "text-gray-900")}>
              I-edit ang Produkto
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label
                htmlFor="edit-name"
                className={cn(theme === "dark" ? "text-slate-300" : "text-gray-700")}
              >
                Pangalan ng Produkto
              </Label>
              <Input
                id="edit-name"
                value={editForm.name}
                onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                placeholder="Pangalan ng produkto"
                className={cn(
                  theme === "dark"
                    ? "border-slate-600 bg-slate-700 text-white placeholder:text-slate-400"
                    : "border-gray-300 bg-white text-gray-900 placeholder:text-gray-500",
                )}
              />
            </div>
            <div>
              <Label
                htmlFor="edit-quantity"
                className={cn(theme === "dark" ? "text-slate-300" : "text-gray-700")}
              >
                Dami
              </Label>
              <Input
                id="edit-quantity"
                type="number"
                value={editForm.quantity}
                onChange={(e) =>
                  setEditForm((prev) => ({
                    ...prev,
                    quantity: parseInt(e.target.value) || 0,
                  }))
                }
                placeholder="Dami"
                className={cn(
                  theme === "dark"
                    ? "border-slate-600 bg-slate-700 text-white placeholder:text-slate-400"
                    : "border-gray-300 bg-white text-gray-900 placeholder:text-gray-500",
                )}
              />
            </div>
            <div>
              <Label
                htmlFor="edit-price"
                className={cn(theme === "dark" ? "text-slate-300" : "text-gray-700")}
              >
                Presyo
              </Label>
              <Input
                id="edit-price"
                type="number"
                step="0.01"
                value={editForm.price}
                onChange={(e) =>
                  setEditForm((prev) => ({ ...prev, price: parseFloat(e.target.value) || 0 }))
                }
                placeholder="Presyo"
                className={cn(
                  theme === "dark"
                    ? "border-slate-600 bg-slate-700 text-white placeholder:text-slate-400"
                    : "border-gray-300 bg-white text-gray-900 placeholder:text-gray-500",
                )}
              />
            </div>
            <div className="flex gap-2 pt-4">
              <Button
                onClick={handleEditSave}
                className={cn(
                  "flex-1 text-white",
                  theme === "dark"
                    ? "bg-purple-600 hover:bg-purple-700"
                    : "bg-purple-500 hover:bg-purple-600",
                )}
              >
                I-save
              </Button>
              <Button
                onClick={handleEditCancel}
                variant="outline"
                className={cn(
                  "flex-1",
                  theme === "dark"
                    ? "border-slate-600 bg-slate-700/50 text-slate-300 hover:bg-slate-600/70"
                    : "border-gray-300 bg-gray-50 text-gray-700 hover:bg-gray-100",
                )}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
