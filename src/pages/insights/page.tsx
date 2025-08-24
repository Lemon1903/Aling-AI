"use client";

import Header from "@/components/Header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLiveMode } from "@/contexts/live-mode-context";
import { useTheme } from "@/contexts/theme-context";
import { cn } from "@/lib/utils";
import Live from "@/pages/insights/live";
import Main from "@/pages/insights/main";

function InsightsPage() {
  const { isLive } = useLiveMode();
  const { theme } = useTheme();

  return (
    <div
      className={`mb-36 min-h-screen ${
        theme === "dark" ? "dark:bg-background" : "bg-gradient-to-br from-gray-50 to-white"
      }`}
    >
      <Header />

      {/* Main Content */}
      <main className="container mx-auto px-4 pt-12 pb-8">
        <div className="space-y-6">
          <Tabs defaultValue="overall" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="overall">Overall Insights</TabsTrigger>
              <TabsTrigger
                value="live"
                className={cn(isLive && "bg-gradient-to-r from-red-500 to-orange-500 text-white")}
              >
                Live Insights
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overall" className="mt-6">
              <Main />
            </TabsContent>

            <TabsContent value="live" className="mt-6">
              <Live />
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}

export default InsightsPage;
