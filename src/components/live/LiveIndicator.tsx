export function LiveIndicator() {
  return (
    <div className="flex items-center justify-center">
      <div className="text-center">
        <div className="relative mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-green-600">
          <div className="h-4 w-4 animate-pulse rounded-full bg-white"></div>
          <div className="absolute inset-0 animate-ping rounded-full bg-green-600 opacity-30"></div>
        </div>
        <h2 className="mb-2 text-2xl font-bold text-green-600 dark:text-green-400">LIVE</h2>
        <p className="text-gray-600 dark:text-gray-400">Broadcasting now...</p>
      </div>
    </div>
  );
}
