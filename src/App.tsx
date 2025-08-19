"use client";

import { Route, BrowserRouter as Router, Routes } from "react-router";

import FloatingNav from "@/components/FloatingNav";
import TextToSpeechTest from "@/components/TextToSpeechTest";
import { LiveModeProvider } from "@/contexts/live-mode-context";
import HomePage from "@/pages/home/page";
import InsightsPage from "@/pages/insights/page";
import InventoryPage from "@/pages/inventory/page";

export default function App() {
  return (
    <LiveModeProvider>
      <Router>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          {/* Sample only below heheh for test,  */}
          <Route path="/tts-test" element={<TextToSpeechTest />} />
        </Routes>
        <FloatingNav />
      </Router>
    </LiveModeProvider>
  );
}
