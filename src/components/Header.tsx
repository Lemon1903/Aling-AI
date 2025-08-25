import { useLocation } from "react-router";

import { MiniThemeToggle } from "@/components/MiniThemeToggle";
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
  const location = useLocation();
  const headingKey = location.pathname.split("/")[1] || "home";

  return (
    <header
      className={cn(
        "relative border-b px-6 py-5 backdrop-blur-md transition-all duration-300",
        theme === "dark" 
          ? "border-slate-700/50 bg-gradient-to-r from-slate-900/90 via-slate-800/90 to-slate-900/90 shadow-lg shadow-slate-900/20" 
          : "border-gray-200/60 bg-gradient-to-r from-white/95 via-gray-50/95 to-white/95 shadow-sm shadow-gray-900/5",
        headingKey === "home" && "border-none bg-transparent shadow-none px-8 py-6",
      )}
    >
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-4">
            <img
              src="/alingaiLogo.svg"
              alt="AlingAI Logo"
              className={cn(
                "transition-all duration-300",
                headingKey === "home" ? "h-10 w-10" : "h-8 w-8"
              )}
            />
            <div>
              <h1
                className={cn(
                  "font-bold tracking-tight transition-all duration-300",
                  headingKey === "home" ? "text-3xl" : "text-2xl",
                  theme === "dark" 
                    ? "bg-gradient-to-r from-white to-slate-200 bg-clip-text text-transparent" 
                    : "bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent",
                )}
              >
                {headings[headingKey].title}
              </h1>
              {headings[headingKey].description && (
                <p className={cn(
                  "text-sm mt-1 transition-all duration-300",
                  theme === "dark" ? "text-slate-400" : "text-gray-600"
                )}>
                  {headings[headingKey].description}
                </p>
              )}
            </div>
          </div>
        </div>
        <div
          className={cn(
            "flex items-center gap-3 transition-all duration-300",
            headingKey !== "home" && cn(
              "border-l pl-4 ml-4",
              theme === "dark" ? "border-slate-600/50" : "border-gray-300/50"
            )
          )}
        >
          <div className={cn(
            "p-1 rounded-lg transition-all duration-300",
            theme === "dark" 
              ? "bg-slate-800/50 hover:bg-slate-700/50" 
              : "bg-white/80 hover:bg-gray-50/80"
          )}>
            <MiniThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
