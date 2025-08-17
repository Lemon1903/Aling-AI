import Header from "@/components/Header";
import { useLiveMode } from "@/contexts/live/hooks";
import { cn } from "@/lib/utils";
import Live from "@/pages/home/live";
import Main from "@/pages/home/main";

function HomePage() {
  const { isLive, setIsLive } = useLiveMode();

  return (
    <div className="relative flex min-h-screen flex-col bg-gray-50 text-gray-900 transition-colors duration-300 dark:bg-slate-950 dark:text-white">
      <Header />

      {/* Live Mode Banner */}
      <div className="pointer-events-none fixed top-0 left-0 z-50 flex w-full justify-center">
        <div
          className={cn(
            "pointer-events-auto mt-2 rounded-lg bg-gray-300 px-4 py-2 font-semibold text-gray-700 shadow-lg transition-all duration-300",
            isLive && "bg-green-600 text-white",
          )}
        >
          Live Mode: {isLive ? "ON" : "OFF"}
          <button
            className="ml-4 rounded border border-white/30 px-3 py-1 text-xs font-bold text-inherit transition-all duration-200 hover:scale-105"
            onClick={() => setIsLive(!isLive)}
          >
            Toggle
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex flex-1 items-center justify-center px-6 pb-32">
        <div className="w-full max-w-7xl">{isLive ? <Live /> : <Main />}</div>
      </main>
    </div>
  );
}

export default HomePage;
