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

      {/* Main Content */}
      <main className="flex flex-1 items-center justify-center px-6 pb-32">
        <div className="w-full max-w-7xl">{isLive ? <Live /> : <Main />}</div>
      </main>
    </div>
  );
}

export default HomePage;
