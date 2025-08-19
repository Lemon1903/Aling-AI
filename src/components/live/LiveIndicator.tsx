export function LiveIndicator() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2">
        <div className="h-3 w-3 rounded-full bg-green-500 animate-pulse"></div>
        <span className="text-sm font-semibold text-green-600 dark:text-green-400">LIVE</span>
      </div>
      <span className="text-xs text-gray-500 dark:text-gray-400">Broadcasting now...</span>
    </div>
  );
}
