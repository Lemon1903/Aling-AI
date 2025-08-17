import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { VoiceCommandOutput } from "@/types/voice-command";

interface ActivityCardProps {
  transaction: VoiceCommandOutput;
}

function ActivityCard({ transaction }: ActivityCardProps) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2 rounded-lg border p-3 transition-colors duration-300",
        transaction.operation === "add"
          ? "border-purple-200 bg-purple-50 dark:border-purple-500/30 dark:bg-purple-500/20"
          : "border-cyan-200 bg-cyan-50 dark:border-cyan-500/30 dark:bg-cyan-500/20",
      )}
    >
      <div>
        <Badge
          className={cn(
            "space-x-2",
            transaction.operation === "add"
              ? "border-purple-200 bg-purple-100 text-purple-800 dark:border-purple-500/50 dark:bg-purple-500/30 dark:text-purple-300"
              : "border-cyan-200 bg-cyan-100 text-cyan-800 dark:border-cyan-500/50 dark:bg-cyan-500/30 dark:text-cyan-300",
          )}
        >
          {transaction.operation === "add" ? "Restock" : "Sold"}
        </Badge>
        <p
          className={cn(
            "font-medium",
            transaction.operation === "add"
              ? "text-purple-800 dark:text-purple-300"
              : "text-cyan-800 dark:text-cyan-300",
          )}
        >
          {transaction.items.map((item, itemIndex) => (
            <span key={itemIndex}>
              {item.quantity}x {item.name} - ₱{(item.price * item.quantity).toFixed(2)}
              {itemIndex < transaction.items.length - 1 ? ", " : ""}
            </span>
          ))}
        </p>
        <p
          className={cn(
            "text-sm",
            transaction.operation === "add"
              ? "text-purple-600 dark:text-purple-400"
              : "text-cyan-600 dark:text-cyan-400",
          )}
        >
          "{transaction.transcribedText || "No transcription available"}"
        </p>
      </div>
    </div>
  );
}

export default ActivityCard;
