import { Zap, Package, ShoppingBag } from "lucide-react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useItems } from "@/contexts/items-context";
import { getLowStockItems } from "@/lib/utils";
import { InventoryTabs } from "./InventoryTabs";
import { LiveSummaryCard } from "./LiveSummaryCard";
import { TemporaryTransactions } from "./TemporaryTransactions";

export function LiveTabs() {
  const { items } = useItems();
  const lowStockItems = getLowStockItems(items);
  const outOfStockItems = items?.filter((item) => item.quantity === 0);

  return (
    <div className="w-full h-full flex flex-col">
      <Tabs defaultValue="summary" className="w-full h-full flex flex-col">
        {/* Tab Navigation */}
        <TabsList className="grid w-full grid-cols-3 mb-6 bg-gray-100/80 dark:bg-slate-800/80 backdrop-blur-sm h-12 flex-shrink-0">
          <TabsTrigger
            value="summary"
            className="flex items-center gap-2 text-sm font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-green-600 dark:data-[state=active]:text-green-400 data-[state=active]:shadow-sm transition-all duration-200"
          >
            <Zap className="h-4 w-4" />
            <span>Live Summary</span>
          </TabsTrigger>
          <TabsTrigger
            value="inventory"
            className="flex items-center gap-2 text-sm font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-blue-600 dark:data-[state=active]:text-blue-400 data-[state=active]:shadow-sm transition-all duration-200"
          >
            <Package className="h-4 w-4" />
            <span>Inventory</span>
            {(lowStockItems?.length > 0 || outOfStockItems?.length > 0) && (
              <div className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                {(lowStockItems?.length || 0) + (outOfStockItems?.length || 0)}
              </div>
            )}
          </TabsTrigger>
          <TabsTrigger
            value="transactions"
            className="flex items-center gap-2 text-sm font-medium data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-purple-600 dark:data-[state=active]:text-purple-400 data-[state=active]:shadow-sm transition-all duration-200"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Transactions</span>
          </TabsTrigger>
        </TabsList>

        {/* Tab Content */}
        <TabsContent value="summary" className="mt-0 space-y-0 flex-1 flex flex-col">
          <div className="flex-1">
            <LiveSummaryCard />
          </div>
        </TabsContent>

        <TabsContent value="inventory" className="mt-0 space-y-0 flex-1 flex flex-col">
          <div className="flex-1">
            <InventoryTabs />
          </div>
        </TabsContent>
        
        <TabsContent value="transactions" className="mt-0 space-y-0 flex-1 flex flex-col">
          <div className="flex-1">
            <TemporaryTransactions />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
