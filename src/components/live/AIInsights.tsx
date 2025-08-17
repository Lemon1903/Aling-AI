import { Brain } from "lucide-react";

interface AIInsightsProps {
  aiInsights: string;
}

export function AIInsights({ aiInsights }: AIInsightsProps) {
  return (
    <div className="flex items-start gap-3 p-4 bg-white/50 dark:bg-slate-800/50 rounded-lg border border-gray-200/50 dark:border-slate-600/50 backdrop-blur-sm">
      <Brain className="mt-0.5 h-4 w-4 text-blue-500 dark:text-blue-400 flex-shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">AI Insights</p>
        <p className="text-sm text-gray-900 dark:text-white leading-relaxed">
          {aiInsights}
        </p>
      </div>
    </div>
  );
}
