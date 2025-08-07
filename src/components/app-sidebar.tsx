"use client"

import { useState, useEffect } from "react";
import { Home, Mic } from 'lucide-react'
import { PackageIcon, AnalyticsIcon, TrendingUpIcon, BulbIcon } from "@/components/ui/icons";
import { ThemeToggle } from "@/components/theme-toggle";
import { MiniThemeToggle } from "@/components/mini-theme-toggle";
import { useTheme } from "@/contexts/theme-context";

// ===============================
// FLOATING NAVIGATION COMPONENT
// ===============================

interface NavItemProps {
  icon: React.ReactNode;
  label: string;
  isActive?: boolean;
  onClick?: () => void;
}

const NavItem = ({ icon, label, isActive = false, onClick }: NavItemProps) => {
  const { theme } = useTheme();
  
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-3 rounded-full transition-all duration-200 ${
        isActive 
          ? theme === 'dark'
            ? 'bg-cyan-500/30 text-white shadow-lg shadow-cyan-500/25' 
            : 'bg-purple-500/30 text-white shadow-lg shadow-purple-500/25'
          : theme === 'dark'
            ? 'text-white hover:text-cyan-200 hover:bg-cyan-500/20'
            : 'text-white hover:text-purple-200 hover:bg-purple-500/20'
      }`}
    >
      <div className={`mb-1 ${isActive ? 'scale-110' : ''} transition-transform duration-200`}>
        {icon}
      </div>
      <span className="text-xs font-medium">{label}</span>
    </button>
  );
};

export function FloatingNav() {
  const { theme } = useTheme();
  
  // Determine active tab based on current path
  const getActiveTab = () => {
    if (typeof window === 'undefined') return 'dashboard';
    
    const pathname = window.location.pathname;
    if (pathname === '/inventory') return 'inventory';
    if (pathname === '/insights') return 'insights';
    if (pathname === '/notifications') return 'notifications';
    if (pathname === '/settings') return 'settings';
    if (pathname === '/voice-command') return 'dashboard';
    if (pathname === '/' || pathname === '') return 'dashboard';
    return 'dashboard'; // Default to dashboard
  };

  const [activeTab, setActiveTab] = useState(() => getActiveTab());

  const navItems = [
    { id: 'inventory', icon: <PackageIcon size={20} />, label: 'Inventory', path: '/inventory', isMain: true },
    { id: 'dashboard', icon: <Mic size={20} />, label: '', path: '/',  isMain: true},
    { id: 'insights', icon: <AnalyticsIcon size={24} />, label: 'AI Insights', isMain: true, path: '/insights' },
  ];

  const handleNavigation = (item: typeof navItems[0]) => {
    // Update active tab immediately
    setActiveTab(item.id);
    
    // Prevent default page reload and handle client-side navigation
    window.history.pushState({}, '', item.path);
    
    // Dispatch a custom event to notify other components of navigation
    window.dispatchEvent(new CustomEvent('navigate', { detail: { url: item.path } }));
  };

  // Listen for browser navigation changes
  useEffect(() => {
    const handlePopState = () => {
      setActiveTab(getActiveTab());
    };

    const handleNavigate = (event: any) => {
      // Update active tab based on the navigation event
      const url = event.detail?.url || window.location.pathname;
      if (url === '/inventory') setActiveTab('inventory');
      else if (url === '/insights') setActiveTab('insights');
      else if (url === '/notifications') setActiveTab('notifications');
      else if (url === '/settings') setActiveTab('settings');
      else setActiveTab('dashboard');
    };

    // Set initial active tab
    setActiveTab(getActiveTab());

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('navigate', handleNavigate);

    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('navigate', handleNavigate);
    };
  }, []);

  return (
    <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
      <div className={`backdrop-blur-lg rounded-2xl px-6 py-3 shadow-2xl transition-colors duration-300 ${
        theme === 'dark'
          ? 'bg-slate-900/80 border border-slate-700/50 shadow-black/20'
          : 'bg-white/90 border border-white/50 shadow-gray-900/10'
      }`}>
        <div className="flex items-center space-x-2">
          {navItems.map((item) => (
            <div key={item.id} className="relative">
              {item.isMain ? (
                // Special styling for the main button with label
                <div className="flex flex-col items-center justify-center">
                  <button
                    onClick={() => handleNavigation(item)}
                    className={`${item.id === 'dashboard' ? 'w-16 h-16' : 'w-14 h-14'} rounded-full transition-all duration-300 flex items-center justify-center ${
                      activeTab === item.id && item.id !== 'dashboard'
                        ? theme === 'dark'
                          ? 'bg-cyan-500 shadow-lg shadow-cyan-500/40 scale-110'
                          : 'bg-purple-500 shadow-lg shadow-purple-500/40 scale-110'
                        : theme === 'dark'
                          ? 'bg-cyan-500/60 hover:bg-cyan-500/80 shadow-lg shadow-cyan-500/25'
                          : 'bg-purple-500/60 hover:bg-purple-500/80 shadow-lg shadow-purple-500/25'
                    }`}
                  >
                    <div className="text-white">
                      {item.icon}
                    </div>
                  </button>
                  {item.label && (
                    <span className={`text-xs font-medium mt-1 transition-all duration-200 ${
                      activeTab === item.id
                        ? theme === 'dark'
                          ? 'text-cyan-400'
                          : 'text-purple-600'
                        : theme === 'dark'
                          ? 'text-white'
                          : 'text-gray-600'
                    }`}>
                      {item.label}
                    </span>
                  )}
                </div>
              ) : (
                // This branch is no longer used since all items are main buttons
                <NavItem
                  icon={item.icon}
                  label={item.label}
                  isActive={activeTab === item.id}
                  onClick={() => handleNavigation(item)}
                />
              )}
              
              {/* Active indicator for all buttons - REMOVED */}
            </div>
          ))}
          
          {/* Theme Toggle */}
          <div className={`ml-2 pl-2 border-l border-opacity-30 ${
            theme === 'dark' ? 'border-cyan-400' : 'border-purple-400'
          }`}>
            <MiniThemeToggle />
          </div>
        </div>
      </div>
    </div>
  );
}

// ===============================
// INSIGHTS HEADER COMPONENT
// ===============================

interface NavSection {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export function InsightsHeader() {
  const { theme } = useTheme();
  const [activeSection, setActiveSection] = useState("ai-analysis");

  const navSections: NavSection[] = [
    {
      id: "ai-analysis",
      label: "AI Analysis",
      icon: <BulbIcon size={16} />
    },
    {
      id: "sales-chart",
      label: "Sales Chart",
      icon: <AnalyticsIcon size={16} />
    },
    {
      id: "top-performers",
      label: "Performance",
      icon: <TrendingUpIcon size={16} />
    },
    {
      id: "inventory-turnover",
      label: "Stock Analysis",
      icon: <PackageIcon size={16} />
    }
  ];

  // Scroll to section function
  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const headerOffset = 120; // Account for fixed header
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
      setActiveSection(sectionId);
    }
  };

  // Track active section on scroll
  useEffect(() => {
    const handleScroll = () => {
      const sections = navSections.map(section => section.id);
      const scrollPosition = window.scrollY + 150;

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = document.getElementById(sections[i]);
        if (section && section.offsetTop <= scrollPosition) {
          setActiveSection(sections[i]);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div className="px-6 pb-4">
      {/* Header */}
      <div className="space-y-2 mb-6">
        <h1 className={`text-2xl lg:text-3xl font-bold ${
          theme === 'dark' ? 'text-white' : 'text-orange-800'
        }`}>
          AI Insights
        </h1>
        <p className={`text-sm lg:text-base ${
          theme === 'dark' ? 'text-slate-400' : 'text-orange-600'
        }`}>
          Mga Payo at Analytics
        </p>
      </div>

      {/* Navigation Bar */}
      <div className={`sticky top-0 z-10 py-3 px-4 rounded-xl border transition-all duration-200 ${
        theme === 'dark'
          ? 'bg-slate-800/80 border-slate-700/50 backdrop-blur-md'
          : 'bg-white/80 border-orange-200/50 backdrop-blur-md'
      } shadow-lg`}>
        <nav className="flex items-center justify-between">
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navSections.map((section) => (
              <button
                key={section.id}
                onClick={() => scrollToSection(section.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  activeSection === section.id
                    ? theme === 'dark'
                      ? 'bg-cyan-500/20 text-cyan-400 shadow-lg'
                      : 'bg-orange-500/20 text-orange-600 shadow-lg'
                    : theme === 'dark'
                      ? 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                      : 'text-orange-600 hover:text-orange-800 hover:bg-orange-100/50'
                }`}
              >
                <span className={activeSection === section.id ? 'scale-110' : ''}>
                  {section.icon}
                </span>
                {section.label}
              </button>
            ))}
          </div>

          {/* Mobile Navigation */}
          <div className="flex md:hidden items-center gap-1 overflow-x-auto scrollbar-hide w-full">
            {navSections.map((section) => (
              <button
                key={section.id}
                onClick={() => scrollToSection(section.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 whitespace-nowrap ${
                  activeSection === section.id
                    ? theme === 'dark'
                      ? 'bg-cyan-500/20 text-cyan-400 shadow-lg'
                      : 'bg-orange-500/20 text-orange-600 shadow-lg'
                    : theme === 'dark'
                      ? 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                      : 'text-orange-600 hover:text-orange-800 hover:bg-orange-100/50'
                }`}
              >
                <span className={activeSection === section.id ? 'scale-110' : ''}>
                  {section.icon}
                </span>
                <span className="hidden sm:inline">{section.label}</span>
              </button>
            ))}
          </div>

          {/* Section Counter and Theme Toggle */}
          <div className="flex items-center gap-3">
            <div className={`hidden lg:flex items-center gap-2 text-xs font-medium ${
              theme === 'dark' ? 'text-slate-400' : 'text-orange-500'
            }`}>
              <div className="w-2 h-2 rounded-full bg-current opacity-50" />
              <span>{navSections.findIndex(s => s.id === activeSection) + 1} of {navSections.length}</span>
            </div>
            <ThemeToggle />
          </div>
        </nav>
      </div>
    </div>
  );
}

// ===============================
// INVENTORY HEADER COMPONENT
// ===============================

export function InventoryHeader() {
  const { theme } = useTheme();
  
  return (
    <div className="px-6 pb-4">
      <div className="space-y-2">
        <h1 className={`text-2xl lg:text-3xl font-bold ${
          theme === 'dark' ? 'text-white' : 'text-orange-800'
        }`}>
          Inventory
        </h1>
        <p className={`text-sm lg:text-base ${
          theme === 'dark' ? 'text-slate-400' : 'text-orange-600'
        }`}>
          Mga Produkto sa Tindahan
        </p>
      </div>
    </div>
  );
}

export function AppSidebar() {
  return (
    <>
      {/* Floating Navigation - This replaces the traditional sidebar */}
      <FloatingNav />
    </>
  )
}
