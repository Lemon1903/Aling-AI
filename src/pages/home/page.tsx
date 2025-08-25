import Header from "@/components/Header";
import { useLiveMode } from "@/contexts/live-mode-context";
import Live from "@/pages/home/live";
import Main from "@/pages/home/main";

function HomePage() {
  const { isLive } = useLiveMode();

  return (
    <div className="relative flex min-h-screen flex-col bg-gray-50 text-gray-900 transition-colors duration-300 dark:bg-slate-950 dark:text-white">
      <Header />

      {/* Main Content */}
      <main className="flex flex-1 items-start justify-center px-2 pt-4 pb-20 sm:px-3 sm:pt-6 sm:pb-24 md:px-4 md:pb-32 lg:px-6">
        <div className="w-full max-w-sm sm:max-w-2xl md:max-w-4xl lg:max-w-6xl xl:max-w-7xl">
          {isLive ? <Live /> : <Main />}
        </div>
      </main>
    </div>
  );
}

export default HomePage;
