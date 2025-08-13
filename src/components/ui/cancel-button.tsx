import { XCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import React from "react";

interface CancelButtonProps {
  onClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  title?: string;
}

export function CancelButton({
  onClick,
  className = "",
  title = "Cancel Recording",
}: CancelButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex h-10 w-28 cursor-pointer flex-col items-center justify-center rounded-full border-2 border-red-400 bg-white text-red-600 shadow-md transition-all duration-200 hover:border-red-700 hover:bg-gradient-to-r hover:from-red-500 hover:to-red-700 hover:text-white focus:ring-2 focus:ring-red-300 md:h-12 md:w-36",
        className,
      )}
      title={title}
    >
      <XCircle className="mb-0.5 h-5 w-5 md:h-6 md:w-6" />
      <span className="text-sm font-bold md:text-base">Cancel</span>
    </button>
  );
}
