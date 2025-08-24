import { MessageCircle } from "lucide-react";

import AdditionalFeaturesCard from "@/components/home/AdditionalFeaturesCard";
import ChatSessionDialog from "@/components/home/ChatSessionDialog";
import LeftColumnCard from "@/components/home/LeftColumnCard";
import MainVoiceRecorder from "@/components/home/MainVoiceRecorder";
import RightColumnCard from "@/components/home/RightColumnCard";
import { useConversationAI } from "@/contexts/conversation-ai-context";

function Main() {
  const { chatService } = useConversationAI();

  return (
    <div className="grid w-full grid-cols-1 gap-3 sm:gap-4 md:grid-cols-1 lg:min-h-[600px] lg:grid-cols-3 lg:items-stretch lg:gap-6 xl:gap-8">
      {/* 1. Voice Recorder - First on mobile, center column on desktop */}
      <div className="relative order-1 flex flex-col items-center justify-center gap-3 sm:gap-4 lg:order-2">
        {chatService.currentSession && chatService.messagesLength > 0 && (
          <ChatSessionDialog session={chatService.currentSession}>
            <button className="absolute -top-2 right-4 z-40 grid size-10 cursor-pointer place-items-center rounded-full bg-blue-500 lg:top-4 lg:right-0">
              <MessageCircle className="size-4" />
            </button>
          </ChatSessionDialog>
        )}
        <MainVoiceRecorder />
      </div>

      {/* 2. Additional Features - Second on mobile/tablet, combined with activities on desktop */}
      <div className="order-2 lg:order-3 lg:space-y-3">
        <div className="lg:hidden">
          <AdditionalFeaturesCard />
        </div>
        <div className="hidden lg:block">
          <div className="space-y-3 sm:space-y-4">
            <RightColumnCard />
            <AdditionalFeaturesCard />
          </div>
        </div>
      </div>

      {/* 3. Left Column (Ngayong Araw + Low Stock) - Third on mobile, first column on desktop */}
      <div className="order-3 lg:order-1 lg:h-full">
        <LeftColumnCard />
      </div>

      {/* 4. Recent Activities - Fourth on mobile, hidden on desktop (shown in right column) */}
      <div className="order-4 lg:hidden">
        <RightColumnCard />
      </div>
    </div>
  );
}

export default Main;
