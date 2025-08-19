"use client";

import { Package, Receipt } from "lucide-react";

import Header from "@/components/Header";
import InventoryList from "@/components/inventory/InventoryList";
import LiveModeBanner from "@/components/inventory/LiveModeBanner";
import TransactionTable from "@/components/inventory/TransactionTable";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function InventoryPage() {
  return (
    <div className="dark:bg-background mb-36 min-h-screen bg-gradient-to-b">
      <Header />

      {/* Live Mode Banner */}
      <LiveModeBanner />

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
              <InventoryList />
            </TabsContent>
            <TabsContent value="transactions" className="mt-6">
              <TransactionTable />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
