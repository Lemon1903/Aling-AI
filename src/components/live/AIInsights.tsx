import { useTransactions } from "@/contexts/transaction-context";
import { Brain } from "lucide-react";

export function AIInsights() {
  const { transactions } = useTransactions();

  const aiInsights =
    (transactions?.length || 0) > 0 ? "Active sales pattern detected" : "Low activity period";

  return (
    <div className="flex items-start gap-3 rounded-lg border border-gray-200/50 bg-white/50 p-4 backdrop-blur-sm dark:border-slate-600/50 dark:bg-slate-800/50">
      <Brain className="mt-0.5 h-4 w-4 flex-shrink-0 text-blue-500 dark:text-blue-400" />
      <div className="min-w-0 flex-1">
        <p className="mb-1 text-xs font-medium text-gray-600 dark:text-gray-400">AI Insights</p>
        <p className="text-sm leading-relaxed text-gray-900 dark:text-white">{aiInsights}</p>
      </div>
    </div>
  );
}
