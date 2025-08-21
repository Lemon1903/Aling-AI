import VoiceRecorder from "@/components/home/VoiceRecorder";
import { BroadcastControlCard, LiveTabs } from "@/components/live";

function Live() {
  return (
    /* Live Mode Layout - 2 Column */
    <div className="w-full max-w-7xl">
      <div className="grid items-start gap-4 md:gap-8 lg:grid-cols-2">
        {/* Left Column - Voice Recorder & Broadcast Control */}
        <div className="flex flex-col items-center space-y-4 md:space-y-6">
          <div className="flex min-h-[300px] w-full max-w-lg items-center justify-center md:min-h-[400px]">
            <VoiceRecorder />
          </div>
          <div className="w-full max-w-lg">
            <BroadcastControlCard />
          </div>
        </div>

        {/* Right Column - Tabbed Interface */}
        <div className="flex flex-col h-full min-h-[600px]">
          <LiveTabs />
        </div>
      </div>
    </div>
  );
}

export default Live;
