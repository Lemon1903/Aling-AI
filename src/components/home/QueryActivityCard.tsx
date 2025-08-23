import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { MessageCircle } from "lucide-react";

function QueryActivityCard({ query, startedAt }: { query: string; startedAt: Date }) {
  const formatDate = (date: Date) => {
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  return (
    <>
      {/* Circular Icon */}
      <div
        className={cn(
          "flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full sm:h-8 sm:w-8 md:h-10 md:w-10",
          "bg-blue-500", // Blue color for query activities
        )}
      >
        <MessageCircle className="h-4 w-4 text-white md:h-5 md:w-5" />
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        {/* Badge and Main Text */}
        <div className="mb-0.5 flex items-center gap-1.5 sm:mb-1 sm:gap-2">
          <Badge
            className={cn(
              "h-4 px-1.5 py-0.5 text-xs md:h-5",
              "border-blue-200 bg-blue-100 text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/20 dark:text-blue-300",
            )}
          >
            Query
          </Badge>
        </div>

        {/* Query Content */}
        <p className="mb-0.5 truncate text-xs font-medium text-gray-900 sm:mb-1 sm:text-sm dark:text-white">
          {query}
        </p>

        {/* Timestamp */}
        <p className="text-xs text-gray-400 dark:text-gray-500">{formatDate(startedAt)}</p>
      </div>
    </>
  );
}

export default QueryActivityCard;
