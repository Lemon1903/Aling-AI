import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Transaction } from "@/types/global";

interface ActivityCardProps {
  transaction: Transaction;
}

function ActivityCard({transaction }: ActivityCardProps) {
  // Format timestamp
  const formatTime = (timestamp: any) => {
    const date = timestamp instanceof Date ? timestamp : new Date(timestamp);
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  return (
    <div className="flex w-full items-start gap-1.5 sm:gap-2 md:gap-2.5 p-1.5 sm:p-2 md:p-2.5 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors duration-200">
      {/* Circular Icon */}
      <div
        className={cn(
          "flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 md:w-10 md:h-10 rounded-full flex-shrink-0",
          transaction.operation === "add"
            ? "bg-purple-500"
            : "bg-green-500",
        )}
      >
        {transaction.operation === "add" ? (
          <Package className="h-4 w-4 md:h-5 md:w-5 text-white" />
        ) : (
          <ShoppingCart className="h-4 w-4 md:h-5 md:w-5 text-white" />
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Badge and Main Text */}
        <div className="flex items-center gap-1.5 sm:gap-2 mb-0.5 sm:mb-1">
          <Badge
            className={cn(
              "text-xs px-1.5 py-0.5 h-4 md:h-5",
              transaction.operation === "add"
                ? "bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-500/20 dark:text-purple-300 dark:border-purple-500/30"
                : "bg-green-100 text-green-800 border-green-200 dark:bg-green-500/20 dark:text-green-300 dark:border-green-500/30",
            )}
          >
            {transaction.operation === "add" ? "Restock" : "Sold"}
          </Badge>
        </div>
        
        {/* Transaction Details */}
        <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white mb-0.5 sm:mb-1 truncate">
          {transaction.items.map((item, itemIndex) => (
            <span key={itemIndex}>
              {item.quantity}x {item.name} - ₱{(item.price * item.quantity).toFixed(2)}
              {itemIndex < transaction.items.length - 1 ? ", " : ""}
            </span>
          ))}
        </p>

        {/* Transcribed Text */}
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5 sm:mb-1 line-clamp-1">
          "{transaction.transcribedText || "No transcription available"}"
        </p>

        {/* Timestamp */}
        <p className="text-xs text-gray-400 dark:text-gray-500">
          {formatTime(transaction.createdAt)}
        </p>
      </div>
    </div>
  );
}

export default ActivityCard;
