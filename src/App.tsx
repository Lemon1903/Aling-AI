"use client";

import { Route, BrowserRouter as Router, Routes } from "react-router";

import FloatingNav from "@/components/FloatingNav";
import { GlobalVoiceStatus } from "@/components/GlobalVoiceStatus";
import { Toaster } from "@/components/ui/toaster";
import ChatSessionProvider from "@/contexts/chat-session-context";
import { ConversationAIProvider } from "@/contexts/conversation-ai-context";
import ItemProvider from "@/contexts/items-context";
import { LiveModeProvider } from "@/contexts/live-mode-context";
import { LiveSessionProvider } from "@/contexts/live-session-context";
import LiveSessionsProvider from "@/contexts/live-sessions-context";
import TransactionProvider from "@/contexts/transaction-context";
import HomePage from "@/pages/home/page";
import InsightsPage from "@/pages/insights/page";
import InventoryPage from "@/pages/inventory/page";

export default function App() {
  return (
    <LiveModeProvider>
      <TransactionProvider>
        <ItemProvider>
          <LiveSessionsProvider>
            <ChatSessionProvider>
              <ConversationAIProvider>
                <LiveSessionProvider>
                  <Router>
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/inventory" element={<InventoryPage />} />
                      <Route path="/insights" element={<InsightsPage />} />
                      {/* Sample only below heheh for test,  */}
                      {/* <Route path="/tts-test" element={<TextToSpeechTest />} />
                        <Route path="/chat-test" element={<ChatTest />} /> */}
                    </Routes>
                    <FloatingNav />
                    <GlobalVoiceStatus />
                    <Toaster />
                  </Router>
                </LiveSessionProvider>
              </ConversationAIProvider>
            </ChatSessionProvider>
          </LiveSessionsProvider>
        </ItemProvider>
      </TransactionProvider>
    </LiveModeProvider>
  );
}
