import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Transaction } from "@/types/global";
import { Package, ShoppingCart } from "lucide-react";

interface ActivityCardProps {
  transaction: Transaction;
}

function ActivityCard({ transaction }: ActivityCardProps) {
  // Format timestamp
  const formatDate = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <div className="flex w-full items-start gap-1.5 rounded-lg p-1.5 transition-colors duration-200 hover:bg-gray-50 sm:gap-2 sm:p-2 md:gap-2.5 md:p-2.5 dark:hover:bg-slate-800/50">
      {/* Circular Icon */}
      <div
        className={cn(
          "flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full sm:h-8 sm:w-8 md:h-10 md:w-10",
          transaction.operation === "add" ? "bg-purple-500" : "bg-green-500",
        )}
      >
        {transaction.operation === "add" ? (
          <Package className="h-4 w-4 text-white md:h-5 md:w-5" />
        ) : (
          <ShoppingCart className="h-4 w-4 text-white md:h-5 md:w-5" />
        )}
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        {/* Badge and Main Text */}
        <div className="mb-0.5 flex items-center gap-1.5 sm:mb-1 sm:gap-2">
          <Badge
            className={cn(
              "h-4 px-1.5 py-0.5 text-xs md:h-5",
              transaction.operation === "add"
                ? "border-purple-200 bg-purple-100 text-purple-800 dark:border-purple-500/30 dark:bg-purple-500/20 dark:text-purple-300"
                : "border-green-200 bg-green-100 text-green-800 dark:border-green-500/30 dark:bg-green-500/20 dark:text-green-300",
            )}
          >
            {transaction.operation === "add" ? "Restock" : "Sold"}
          </Badge>
        </div>

        {/* Transaction Details */}
        <p className="mb-0.5 truncate text-xs font-medium text-gray-900 sm:mb-1 sm:text-sm dark:text-white">
          {transaction.items.map((item, itemIndex) => (
            <span key={itemIndex}>
              {item.quantity}x {item.name} - ₱{(item.price * item.quantity).toFixed(2)}
              {itemIndex < transaction.items.length - 1 ? ", " : ""}
            </span>
          ))}
        </p>

        {/* Transcribed Text */}
        <p className="mb-0.5 line-clamp-1 text-xs text-gray-500 sm:mb-1 dark:text-gray-400">
          "{transaction.transcribedText || "No transcription available"}"
        </p>

        {/* Timestamp */}
        <p className="text-xs text-gray-400 dark:text-gray-500">
          {formatDate(transaction.createdAt)}
        </p>
      </div>
    </div>
  );
}

export default ActivityCard;
