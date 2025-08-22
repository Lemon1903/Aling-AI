"use client";

import { Mic, X } from "lucide-react";
import { NavLink } from "react-router";

import { AnalyticsIcon, PackageIcon } from "@/components/ui/icons";
import { useLiveMode } from "@/contexts/live-mode-context";
import { useTheme } from "@/contexts/theme-context";
import { cn } from "@/lib/utils";

export function FloatingNav() {
  const { theme } = useTheme();
  const { isLive, toggleLive } = useLiveMode();

  const navItems = [
    {
      id: "inventory",
      icon: <PackageIcon size={20} />,
      label: "Inventory",
      path: "/inventory",
      isMain: true,
    },
    {
      id: "dashboard",
      icon: isLive ? <X size={20} /> : <Mic size={20} />,
      label: isLive ? "Exit Live" : "",
      path: "/",
      isMain: true,
      onClick: isLive ? toggleLive : undefined,
    },
    {
      id: "insights",
      icon: <AnalyticsIcon size={20} />,
      label: "AI Insights",
      isMain: true,
      path: "/insights",
    },
  ];

  return (
    <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 transform">
      <div
        className={cn(
          "rounded-full px-12 py-2 shadow-2xl backdrop-blur-lg transition-colors duration-300",
          theme === "dark"
            ? "border border-slate-700/50 bg-slate-900/80 shadow-black/20"
            : "border border-white/50 bg-white/90 shadow-gray-900/10",
        )}
      >
        <nav className="flex items-center space-x-8">
          {navItems.map((item) => (
            <li key={item.id} className="flex items-center justify-center">
              {item.onClick ? (
                <button
                  onClick={item.onClick}
                  className={cn(
                    "flex items-center justify-center rounded-full transition-all duration-300",
                    item.id === "dashboard" ? "h-12 w-12" : "h-10 w-10",
                    isLive && item.id === "dashboard"
                      ? theme === "dark"
                        ? "bg-red-500/80 shadow-lg shadow-red-500/40 hover:bg-red-500"
                        : "bg-red-500/80 shadow-lg shadow-red-500/40 hover:bg-red-500"
                      : theme === "dark"
                        ? "bg-cyan-500/60 shadow-lg shadow-cyan-500/25 hover:bg-cyan-500/80"
                        : "bg-purple-500/60 shadow-lg shadow-purple-500/25 hover:bg-purple-500/80",
                  )}
                >
                  {item.icon}
                </button>
              ) : (
                <NavLink to={item.path}>
                  {({ isActive }) => (
                    <div
                      className={cn(
                        "flex items-center justify-center rounded-full transition-all duration-300",
                        item.id === "dashboard" ? "h-12 w-12" : "h-10 w-10",
                        isActive && item.id !== "dashboard"
                          ? theme === "dark"
                            ? "scale-110 bg-cyan-500 shadow-lg shadow-cyan-500/40"
                            : "scale-110 bg-purple-500 shadow-lg shadow-purple-500/40"
                          : theme === "dark"
                            ? "bg-cyan-500/60 shadow-lg shadow-cyan-500/25 hover:bg-cyan-500/80"
                            : "bg-purple-500/60 shadow-lg shadow-purple-500/25 hover:bg-purple-500/80",
                      )}
                    >
                      {item.icon}
                    </div>
                  )}
                </NavLink>
              )}
            </li>
          ))}
        </nav>
      </div>
    </div>
  );
}

export default FloatingNav;
