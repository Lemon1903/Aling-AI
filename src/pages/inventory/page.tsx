"use client";

import { doc, updateDoc } from "firebase/firestore";
import { AlertTriangle, CheckCircle, Edit, XCircle } from "lucide-react";
import { useState } from "react";

import Header from "@/components/Header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLiveMode } from "@/contexts/live/hooks";
import { itemConverter } from "@/converters/item-converter";
import useRealtimeData from "@/hooks/useRealtimeData";
import { db } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import type { Item } from "@/types/global";

export default function InventoryPage() {
  const { isLive, setIsLive } = useLiveMode();
  const [editingItem, setEditingItem] = useState<(Item & { id?: string }) | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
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
        return <CheckCircle className="size-4 text-green-500 dark:text-green-400" />;
      case "Low Stock":
        return <AlertTriangle className="size-4 text-yellow-500 dark:text-yellow-400" />;
      case "Out of Stock":
        return <XCircle className="size-4 text-red-500 dark:text-red-400" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      "In Stock":
        "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-300 dark:border-green-500/50",
      "Low Stock":
        "bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-300 dark:border-yellow-500/50",
      "Out of Stock":
        "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-300 dark:border-red-500/50",
    };

    const labels = {
      "In Stock": "May Stock",
      "Low Stock": "Mauubos Na",
      "Out of Stock": "Ubos Na",
    };

    return (
      <Badge className={cn("border", variants[status as keyof typeof variants])}>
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
    <div className="mb-36 min-h-screen bg-gradient-to-br from-gray-50 to-white dark:from-slate-900 dark:to-slate-800">
      <Header />
      <main className="space-y-6 p-4">
        {/* Inventory List */}
        <div className="grid gap-4">
          {isLoading ? (
            <div className="text-center text-gray-500 max-md:text-sm dark:text-slate-400">
              Nagloload ang mga items...
            </div>
          ) : error ? (
            <div className="text-center text-red-500 max-md:text-sm dark:text-red-400">
              May error na nangyari sa pag-load ng mga items.
            </div>
          ) : items?.length === 0 ? (
            <Card className="border border-gray-200 bg-white/70 backdrop-blur-sm dark:border-slate-600/30 dark:bg-slate-800/50">
              <CardContent className="p-8 text-center">
                <p className="text-gray-600 dark:text-slate-400">Walang nakitang produkto.</p>
              </CardContent>
            </Card>
          ) : (
            items?.map((item) => (
              <Card
                key={item.name}
                className="border border-gray-200 bg-white/70 backdrop-blur-sm transition-all duration-300 hover:bg-white/90 hover:shadow-md dark:border-slate-600/30 dark:bg-slate-800/50 dark:hover:bg-slate-800/70"
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="mb-2 flex items-center gap-2">
                        {getStatusIcon(getItemStatus(item.quantity))}
                        <h3 className="font-semibold text-gray-800 dark:text-white">{item.name}</h3>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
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
                          <p className="text-gray-600 dark:text-slate-400">Presyo:</p>
                          <p className="font-semibold text-purple-800 dark:text-cyan-300">
                            ₱{item.price}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600 dark:text-slate-400">Status:</p>
                          {getStatusBadge(getItemStatus(item.quantity))}
                        </div>
                      </div>
                    </div>

                    <div className="ml-4 flex flex-col gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="border border-purple-200 bg-purple-50/50 text-purple-700 transition-colors duration-300 hover:bg-purple-100 hover:text-purple-800 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-300 dark:hover:bg-slate-600/70 dark:hover:text-white"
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

        {/* Edit Item Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="border-gray-200 bg-white sm:max-w-md dark:border-slate-700 dark:bg-slate-800">
            <DialogHeader>
              <DialogTitle className="text-gray-900 dark:text-white">
                I-edit ang Produkto
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-name" className="text-gray-700 dark:text-slate-300">
                  Pangalan ng Produkto
                </Label>
                <Input
                  id="edit-name"
                  value={editForm.name}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Pangalan ng produkto"
                  className="border-gray-300 bg-white text-gray-900 placeholder:text-gray-500 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:placeholder:text-slate-400"
                />
              </div>
              <div>
                <Label htmlFor="edit-quantity" className="text-gray-700 dark:text-slate-300">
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
                  className="border-gray-300 bg-white text-gray-900 placeholder:text-gray-500 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:placeholder:text-slate-400"
                />
              </div>
              <div>
                <Label htmlFor="edit-price" className="text-gray-700 dark:text-slate-300">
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
                  className="border-gray-300 bg-white text-gray-900 placeholder:text-gray-500 dark:border-slate-600 dark:bg-slate-700 dark:text-white dark:placeholder:text-slate-400"
                />
              </div>
              <div className="flex gap-2 pt-4">
                <Button
                  onClick={handleEditSave}
                  className="flex-1 bg-purple-500 text-white hover:bg-purple-600 dark:bg-purple-600 dark:hover:bg-purple-700"
                >
                  I-save
                </Button>
                <Button
                  onClick={handleEditCancel}
                  variant="outline"
                  className="flex-1 border-gray-300 bg-gray-50 text-gray-700 hover:bg-gray-100 dark:border-slate-600 dark:bg-slate-700/50 dark:text-slate-300 dark:hover:bg-slate-600/70"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
