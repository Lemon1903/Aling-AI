import { ShoppingCart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useItems } from "@/contexts/items-context";
import { getLowStockItems } from "@/lib/utils";
import type { Item } from "@/types/global";

interface InventoryTabContentProps {
  items?: Item[];
  title: string;
  statusColor: string;
  statusText: string;
}

function InventoryTabContent({
  items,
  title,
  statusColor,
  statusText,
}: InventoryTabContentProps) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex-shrink-0">
        <CardTitle className="text-sm text-gray-900 dark:text-white">
          {title} ({items?.length ?? "--"})
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col">
        <ScrollArea className="h-[240px] pr-4">
          <div className="space-y-3">
            {items?.map((item, index) => (
              <div
                key={item.name || index}
                className="flex items-center justify-between border-b pb-3 last:border-0 dark:border-slate-600"
              >
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white">{item.name}</h4>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {statusText === "Out of Stock" ? `₱${item.price}` : `Qty: ${item.quantity}`}
                  </p>
                </div>
                <div className={`text-xs font-medium ${statusColor}`}>{statusText}</div>
              </div>
            ))}
            {items && items.length === 0 && (
              <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-8">
                No {title.toLowerCase()}
              </p>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

export function InventoryTabs() {
  const { items } = useItems();

  // Calculate inventory data
  const lowStockItems = getLowStockItems(items);
  const outOfStockItems = items?.filter((item) => item.quantity === 0);
  const inStockItems = items?.filter((item) => item.quantity >= 6);

  return (
    <div className="h-full flex flex-col space-y-4">
      <Tabs defaultValue="in-stock" className="flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-3 bg-gray-100 dark:bg-slate-800 flex-shrink-0">
          <TabsTrigger
            value="in-stock"
            className="data-[state=active]:text-green-600 dark:data-[state=active]:text-green-400 text-sm data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700"
          >
            In Stock ({inStockItems?.length ?? "--"})
          </TabsTrigger>
          <TabsTrigger
            value="low-stock"
            className="data-[state=active]:text-yellow-600 dark:data-[state=active]:text-yellow-400 text-sm data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700"
          >
            Low Stock ({lowStockItems?.length ?? "--"})
          </TabsTrigger>
          <TabsTrigger
            value="out-of-stock"
            className="data-[state=active]:text-red-600 dark:data-[state=active]:text-red-400 text-sm data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700"
          >
            Out of Stock ({outOfStockItems?.length ?? "--"})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="in-stock" className="flex-1 mt-4">
          <InventoryTabContent
            items={inStockItems}
            title="Items in Stock"
            statusColor="text-green-600 dark:text-green-400"
            statusText="In Stock"
          />
        </TabsContent>

        <TabsContent value="low-stock" className="flex-1 mt-4">
          <InventoryTabContent
            items={lowStockItems}
            title="Low Stock Items"
            statusColor="text-yellow-600 dark:text-yellow-400"
            statusText="Low Stock"
          />
        </TabsContent>

        <TabsContent value="out-of-stock" className="flex-1 mt-4">
          <InventoryTabContent
            items={outOfStockItems}
            title="Out of Stock Items"
            statusColor="text-red-600 dark:text-red-400"
            statusText="Out of Stock"
          />
        </TabsContent>
      </Tabs>

      {/* Select Inventory Section */}
      <Card className="flex-shrink-0">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-blue-600 dark:text-blue-400 text-sm">
            <ShoppingCart className="h-4 w-4" />
            Select Inventory
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2">
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Choose items to highlight during live stream
            </p>
            <Button
              variant="outline"
              size="sm"
              className="w-full text-sm"
              disabled
            >
              Select Items
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
