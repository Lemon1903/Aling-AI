import { InventoryTabContent } from "@/components/live/InventoryTabContent";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Item } from "@/types/global";

interface InventoryTabsProps {
  inStockItems: Item[];
  lowStockItems: Item[];
  outOfStockItems: Item[];
}

export function InventoryTabs({
  inStockItems,
  lowStockItems,
  outOfStockItems,
}: InventoryTabsProps) {
  const cardBaseStyles =
    "bg-white dark:bg-slate-900 shadow-md hover:shadow-lg transition-shadow border border-[var(--border)] text-gray-900 dark:text-white";

  return (
    <Tabs defaultValue="in-stock" className="w-full space-y-4">
      <TabsList className="grid w-full grid-cols-3 bg-gray-100 dark:bg-slate-800">
        <TabsTrigger
          value="in-stock"
          className="data-[state=active]:text-var(--success) dark:data-[state=active]:text-var(--success) text-sm data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700"
        >
          In Stock ({inStockItems.length})
        </TabsTrigger>
        <TabsTrigger
          value="low-stock"
          className="data-[state=active]:text-var(--warning) dark:data-[state=active]:text-var(--warning) text-sm data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700"
        >
          Low Stock ({lowStockItems.length})
        </TabsTrigger>
        <TabsTrigger
          value="out-of-stock"
          className="data-[state=active]:text-var(--destructive) dark:data-[state=active]:text-var(--destructive) text-sm data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700"
        >
          Out of Stock ({outOfStockItems.length})
        </TabsTrigger>
      </TabsList>

      <TabsContent value="in-stock">
        <InventoryTabContent
          items={inStockItems}
          title="Items in Stock"
          statusColor="text-var(--success) dark:text-var(--success)"
          statusText="In Stock"
          cardBaseStyles={cardBaseStyles}
        />
      </TabsContent>

      <TabsContent value="low-stock">
        <InventoryTabContent
          items={lowStockItems}
          title="Low Stock Items"
          statusColor="text-var(--warning) dark:text-var(--warning)"
          statusText="Low Stock"
          cardBaseStyles={cardBaseStyles}
        />
      </TabsContent>

      <TabsContent value="out-of-stock">
        <InventoryTabContent
          items={outOfStockItems}
          title="Out of Stock Items"
          statusColor="text-var(--destructive) dark:text-var(--destructive)"
          statusText="Out of Stock"
          cardBaseStyles={cardBaseStyles}
        />
      </TabsContent>
    </Tabs>
  );
}
