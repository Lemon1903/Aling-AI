"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { db } from "@/lib/firebase";
import type { Item } from "@/types/voice-command";
import { collection, doc, onSnapshot, query, updateDoc } from "firebase/firestore";
import { AlertTriangle, CheckCircle, Edit, Plus, XCircle } from "lucide-react";
import { useEffect, useState } from "react";

export default function InventoryPage() {
  // const [searchTerm, setSearchTerm] = useState("");
  // const [filterStatus, setFilterStatus] = useState("all");
  const [items, setItems] = useState<Item[]>([]);
  const [editingItem, setEditingItem] = useState<(Item & { id?: string }) | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    quantity: 0,
    price: 0,
  });

  useEffect(() => {
    const qItems = query(collection(db, "items"));
    const unsubscribeItems = onSnapshot(qItems, (snapshot) => {
      setItems(
        snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }) as Item & { id: string }),
      );
    });

    return () => unsubscribeItems();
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
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "Low Stock":
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case "Out of Stock":
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      "In Stock": "bg-green-100 text-green-800",
      "Low Stock": "bg-yellow-100 text-yellow-800",
      "Out of Stock": "bg-red-100 text-red-800",
    };

    const labels = {
      "In Stock": "May Stock",
      "Low Stock": "Mauubos Na",
      "Out of Stock": "Ubos Na",
    };

    return (
      <Badge className={variants[status as keyof typeof variants]}>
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

  // const filteredItems = inventoryItems.filter((item) => {
  //   const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
  //   const matchesFilter =
  //     filterStatus === "all" ||
  //     (filterStatus === "low" && item.status === "Low Stock") ||
  //     (filterStatus === "out" && item.status === "Out of Stock") ||
  //     (filterStatus === "in" && item.status === "In Stock");

  //   return matchesSearch && matchesFilter;
  // });

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <div className="ml-0 min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 md:ml-44">
          <header className="border-b border-orange-100 bg-white/80 p-4 backdrop-blur-sm">
            <div className="flex items-center gap-4">
              <SidebarTrigger />
              <div>
                <h1 className="text-2xl font-bold text-orange-800">Inventory</h1>
                <p className="text-sm text-orange-600">Mga Produkto sa Tindahan</p>
              </div>
            </div>
          </header>

          <main className="space-y-6 p-4">
            {/* Search and Filter */}
            {/* <Card className="border-orange-200 bg-white/70 backdrop-blur-sm">
              <CardContent className="p-4">
                <div className="flex flex-col gap-4 md:flex-row">
                  <div className="relative flex-1">
                    <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-orange-400" />
                    <Input
                      placeholder="Hanapin ang produkto..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="border-orange-200 pl-10 focus:border-orange-400"
                    />
                  </div>
                  <Select value={filterStatus} onValueChange={setFilterStatus}>
                    <SelectTrigger className="w-full border-orange-200 md:w-48">
                      <Filter className="mr-2 h-4 w-4" />
                      <SelectValue placeholder="Filter" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Lahat ng Items</SelectItem>
                      <SelectItem value="in">May Stock</SelectItem>
                      <SelectItem value="low">Mauubos Na</SelectItem>
                      <SelectItem value="out">Ubos Na</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card> */}

            {/* Add New Item Button */}
            <Button
              className="w-full bg-orange-500 hover:bg-orange-600 md:w-auto"
              onClick={() => (window.location.pathname = `/`)}
            >
              <Plus className="mr-2 h-4 w-4" />
              Magdagdag ng Bagong Produkto
            </Button>

            {/* Inventory List */}
            <div className="grid gap-4">
              {items.map((item) => (
                <Card
                  key={item.name}
                  className="border-orange-200 bg-white/70 backdrop-blur-sm transition-shadow hover:shadow-md"
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="mb-2 flex items-center gap-2">
                          {getStatusIcon(getItemStatus(item.quantity))}
                          <h3 className="font-semibold text-orange-800">{item.name}</h3>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-sm md:grid-cols-4">
                          <div>
                            <p className="text-orange-600">Stock:</p>
                            <p className="font-semibold text-orange-800">{item.quantity} pcs</p>
                          </div>
                          <div>
                            <p className="text-orange-600">Min Stock:</p>
                            <p className="font-semibold text-orange-800">6 pcs</p>
                          </div>
                          <div>
                            <p className="text-orange-600">Presyo:</p>
                            <p className="font-semibold text-orange-800">₱{item.price}</p>
                          </div>
                          <div>
                            <p className="text-orange-600">Status:</p>
                            {getStatusBadge(getItemStatus(item.quantity))}
                          </div>
                        </div>
                      </div>

                      <div className="ml-4 flex flex-col gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="border-orange-200 hover:bg-orange-50"
                          onClick={() => handleEditClick(item as Item & { id?: string })}
                        >
                          <Edit className="mr-1 h-4 w-4" />
                          Edit
                        </Button>
                        {/* <Button
                          size="sm"
                          className="bg-green-500 hover:bg-green-600"
                          onClick={() => (window.location.pathname = `/`)}
                        >
                          <Plus className="mr-1 h-4 w-4" />
                          Restock
                        </Button> */}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {items.length === 0 && (
              <Card className="border-orange-200 bg-white/70 backdrop-blur-sm">
                <CardContent className="p-8 text-center">
                  <p className="text-orange-600">Walang nakitang produkto.</p>
                </CardContent>
              </Card>
            )}

            {/* Edit Item Dialog */}
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Edit Item</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="edit-name">Pangalan ng Produkto</Label>
                    <Input
                      id="edit-name"
                      value={editForm.name}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
                      placeholder="Pangalan ng produkto"
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-quantity">Dami</Label>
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
                    />
                  </div>
                  <div>
                    <Label htmlFor="edit-price">Presyo</Label>
                    <Input
                      id="edit-price"
                      type="number"
                      step="0.01"
                      value={editForm.price}
                      onChange={(e) =>
                        setEditForm((prev) => ({ ...prev, price: parseFloat(e.target.value) || 0 }))
                      }
                      placeholder="Presyo"
                    />
                  </div>
                  <div className="flex gap-2 pt-4">
                    <Button
                      onClick={handleEditSave}
                      className="flex-1 bg-orange-500 hover:bg-orange-600"
                    >
                      I-save
                    </Button>
                    <Button onClick={handleEditCancel} variant="outline" className="flex-1">
                      Cancel
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
