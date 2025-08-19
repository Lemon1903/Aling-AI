import VoiceRecorder from "@/components/home/VoiceRecorder";
import { AIInsights, InventoryTabs, LiveSummaryCard } from "@/components/live";

function Live() {
  return (
    /* Live Mode Layout - 2 Column */
    <div className="w-full max-w-7xl">
      <div className="grid items-start gap-4 md:gap-8 lg:grid-cols-2">
        {/* Left Column - Voice Recorder & AI Insights */}
        <div className="flex flex-col items-center space-y-4 md:space-y-6">
          <div className="flex min-h-[300px] w-full max-w-lg items-center justify-center md:min-h-[400px]">
            <VoiceRecorder />
          </div>
          <div className="w-full max-w-lg">
            <AIInsights />
          </div>
        </div>

        {/* Right Column - Live Summary & Inventory Tabs */}
        <div className="space-y-4 md:space-y-6">
          <LiveSummaryCard />
          <InventoryTabs />
        </div>
      </div>
    </div>
  );
}

export default Live;
