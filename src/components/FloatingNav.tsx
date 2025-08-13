"use client";

import { Mic } from "lucide-react";
import { NavLink } from "react-router";

import { AnalyticsIcon, PackageIcon } from "@/components/ui/icons";
import { useTheme } from "@/contexts/theme-context";
import { cn } from "@/lib/utils";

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
    icon: <Mic size={20} />,
    label: "",
    path: "/",
    isMain: true,
  },
  {
    id: "insights",
    icon: <AnalyticsIcon size={20} />,
    label: "AI Insights",
    isMain: true,
    path: "/insights",
  },
];

export function FloatingNav() {
  const { theme } = useTheme();

  return (
    <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 transform">
      <div
        className={cn(
          "rounded-2xl px-6 py-3 shadow-2xl backdrop-blur-lg transition-colors duration-300",
          theme === "dark"
            ? "border border-slate-700/50 bg-slate-900/80 shadow-black/20"
            : "border border-white/50 bg-white/90 shadow-gray-900/10",
        )}
      >
        <nav className="flex items-center space-x-2">
          {navItems.map((item) => (
            <li key={item.id} className="flex flex-col items-center justify-center">
              <NavLink to={item.path}>
                {({ isActive }) => (
                  <>
                    <div
                      className={cn(
                        "flex items-center justify-center rounded-full transition-all duration-300",
                        item.id === "dashboard" ? "h-16 w-16" : "h-14 w-14",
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
                    <span
                      className={cn(
                        "mt-1 text-xs font-medium text-nowrap transition-all duration-200",
                        isActive
                          ? theme === "dark"
                            ? "text-cyan-400"
                            : "text-purple-600"
                          : theme === "dark"
                            ? "text-white"
                            : "text-gray-600",
                      )}
                    >
                      {item.label}
                    </span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </nav>
      </div>
    </div>
  );
}

export default FloatingNav;
