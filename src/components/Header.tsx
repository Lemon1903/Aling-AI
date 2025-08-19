import { useLocation } from "react-router";

import { MiniThemeToggle } from "@/components/MiniThemeToggle";
import { LiveIndicator } from "@/components/live";
import { useLiveMode } from "@/contexts/live-mode-context";
import { useTheme } from "@/contexts/theme-context";
import { cn } from "@/lib/utils";

type Headings = {
  [key: string]: { title: string; description: string };
};

const headings: Headings = {
  insights: {
    title: "AI Insights",
    description: "Mga Payo at Analytics",
  },
  inventory: {
    title: "Inventory",
    description: "Mga Produkto sa Tindahan",
  },
  home: {
    title: "AlingAI",
    description: "",
  },
};

function Header() {
  const { theme } = useTheme();
  const { isLive } = useLiveMode();
  const location = useLocation();
  const headingKey = location.pathname.split("/")[1] || "home";

  return (
    <header
      className={cn(
        "border-b p-4 backdrop-blur-sm",
        theme === "dark" ? "border-slate-700 bg-slate-800/80" : "border-gray-200 bg-white/80",
        headingKey === "home" && "border-none bg-transparent p-6",
      )}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1
                className={cn(
                  "text-2xl font-bold",
                  theme === "dark" ? "text-white" : "text-gray-800",
                )}
              >
                {headings[headingKey].title}
              </h1>
              {isLive && headingKey === "home" && <LiveIndicator />}
            </div>
            <p className={cn("text-sm", theme === "dark" ? "text-slate-400" : "text-gray-600")}>
              {headings[headingKey].description}
            </p>
          </div>
        </div>
        <div
          className={cn(
            "border-opacity-30 ml-2 border-l pl-2",
            theme === "dark" ? "border-cyan-400" : "border-purple-400",
            headingKey === "home" && "border-l-0",
          )}
        >
          <MiniThemeToggle />
        </div>
      </div>
    </header>
  );
}

export default Header;
