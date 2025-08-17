import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { Item } from "@/types/voice-command";

interface InventoryTabContentProps {
  items: Item[];
  title: string;
  statusColor: string;
  statusText: string;
  cardBaseStyles: string;
}

export function InventoryTabContent({
  items,
  title,
  statusColor,
  statusText,
  cardBaseStyles,
}: InventoryTabContentProps) {
  return (
    <Card className={cardBaseStyles}>
      <CardHeader>
        <CardTitle className="text-sm text-gray-900 dark:text-white">
          {title} ({items.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[140px] pr-4">
          <div className="space-y-3">
            {items.map((item, index) => (
              <div
                key={item.name || index}
                className="flex items-center justify-between border-b pb-2 last:border-0 dark:border-slate-600"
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
            {items.length === 0 && (
              <p className="text-center text-sm text-gray-500 dark:text-gray-400">
                No {title.toLowerCase()}
              </p>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
