"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { VoiceCommandResult } from "@/components/VoiceCommandResult";
import { useVoiceRecording } from "@/hooks/useVoiceRecording";
import { processVoiceCommand } from "@/services/voice-command-api";
import { useTheme } from "@/contexts/theme-context";
import { MiniThemeToggle } from "@/components/mini-theme-toggle";
import type { AIPromptResponse } from "@/types/voice-command";
import { useMutation } from "@tanstack/react-query";
import { AlertTriangle, Mic, Package, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";

// Import the existing page components
import { db } from "@/lib/firebase";
import InsightsPage from "@/pages/insights/page";
import InventoryPage from "@/pages/inventory/page";
import {
  collection,
  doc,
  getDoc,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";

export default function HomePage() {
  const [isListening, setIsListening] = useState(false);
  const [currentRoute, setCurrentRoute] = useState(window.location.pathname);
  const [isProcessing, setIsProcessing] = useState(false);
  const [voiceResult, setVoiceResult] = useState<AIPromptResponse | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [recentCommands, setRecentCommands] = useState<AIPromptResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [itemsCount, setItemsCount] = useState<number | null>(null);
  const [soldCount, setSoldCount] = useState<number | null>(null);
  const [lowAlertCount, setLowAlertCount] = useState<number | null>(null);
  const [amplitude, setAmplitude] = useState(0.3);

  const { startRecording, stopRecording, error: recordingError } = useVoiceRecording();
  const { theme } = useTheme();

  // Animation effect for voice recording
  useEffect(() => {
    if (isListening) {
      const interval = setInterval(() => {
        setAmplitude(Math.random() * 0.7 + 0.3);
      }, 150);
      return () => clearInterval(interval);
    } else {
      setAmplitude(0.3);
    }
  }, [isListening]);

  useEffect(() => {
    const qTransaction = query(collection(db, "transactions"), orderBy("createdAt", "desc"));
    const unsubscribeTransactions = onSnapshot(qTransaction, (snapshot) => {
      setLoading(false);
      setRecentCommands(
        snapshot.docs.map((doc) => {
          return doc.data() as AIPromptResponse;
        }),
      );
      setSoldCount(
        snapshot.docs.reduce((total, transaction) => {
          const transactionData = transaction.data() as AIPromptResponse;
          return (
            total +
            (transactionData.operation.toLowerCase() === "subtract"
              ? transactionData.items.reduce((sum, item) => sum + item.quantity, 0)
              : 0)
          );
        }, 0),
      );
    });

    const qItems = query(collection(db, "items"));
    const unsubscribeItems = onSnapshot(qItems, (snapshot) => {
      setItemsCount(snapshot.docs.filter((doc) => doc.data().quantity).length);
      setLowAlertCount(
        snapshot.docs.filter((doc) => {
          const data = doc.data();
          return data.quantity <= 6 && data.quantity > 0;
        }).length,
      );
    });

    return () => {
      unsubscribeTransactions();
      unsubscribeItems();
    };
  }, []);

  const currentDate = new Date().toLocaleDateString("fil-PH", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const handleVoiceInput = async () => {
    if (isListening) {
      // Stop recording and process
      setIsListening(false);
      setIsProcessing(true);
      setVoiceError(null);

      try {
        const audioBlob = await stopRecording();
        if (audioBlob) {
          const commandResult = await processVoiceCommand(audioBlob);
          const modifiedItems = [];
          for (const item of commandResult.items) {
            const itemDoc = await getDoc(doc(db, "items", item.name));
            modifiedItems.push({
              ...item,
              price: itemDoc.exists() ? itemDoc.data().price : item.price,
            });
          }
          setVoiceResult({ ...commandResult, items: modifiedItems });
        }
      } catch (err) {
        setVoiceError(err instanceof Error ? err.message : "Failed to process voice command");
      } finally {
        setIsProcessing(false);
      }
    } else {
      // Start recording
      setIsListening(true);
      setVoiceError(null);
      await startRecording();
    }
  };

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (voiceResult) {
        console.log("Saving to database:", voiceResult);
        setVoiceResult(null);

        // Save transaction record
        await setDoc(doc(collection(db, "transactions")), {
          ...voiceResult,
          createdAt: serverTimestamp(),
        });

        // Process each item in the voice result
        for (const item of voiceResult.items) {
          const itemDocRef = doc(db, "items", item.name);
          const itemDoc = await getDoc(itemDocRef);

          if (itemDoc.exists()) {
            // Item exists - update quantity based on operation
            const currentData = itemDoc.data();
            const currentQuantity = currentData.quantity || 0;

            if (voiceResult.operation.toUpperCase() === "ADD") {
              // Add to inventory (restock)
              await updateDoc(itemDocRef, {
                quantity: increment(item.quantity),
                price: item.price > 0 ? item.price : currentData.price,
                lastUpdated: serverTimestamp(),
              });
            } else if (voiceResult.operation.toUpperCase() === "SUBTRACT") {
              // Subtract from inventory (sale)
              const newQuantity = Math.max(0, currentQuantity - item.quantity);
              await updateDoc(itemDocRef, {
                quantity: newQuantity,
                lastUpdated: serverTimestamp(),
              });
              if (newQuantity === 0) {
                setItemsCount((prevCount) => {
                  console.log("Previous Count:", prevCount);
                  return prevCount !== null ? prevCount - 1 : null;
                });
              }
            }
          } else {
            // Item doesn't exist
            if (voiceResult.operation.toUpperCase() === "ADD") {
              // Create new item only if operation is ADD
              await setDoc(itemDocRef, {
                name: item.name,
                quantity: item.quantity,
                price: item.price,
                createdAt: serverTimestamp(),
                lastUpdated: serverTimestamp(),
              });
            }
            // If operation is SUBTRACT and item doesn't exist, do nothing
          }
        }
      }
    },
  });

  const handleCancelVoiceCommand = () => {
    setVoiceResult(null);
  };

  // Listen for navigation events from sidebar
  useEffect(() => {
    const handleNavigate = (event: CustomEvent) => {
      setCurrentRoute(event.detail.url);
    };

    const handlePopState = () => {
      setCurrentRoute(window.location.pathname);
    };

    window.addEventListener("navigate", handleNavigate as EventListener);
    window.addEventListener("popstate", handlePopState);

    return () => {
      window.removeEventListener("navigate", handleNavigate as EventListener);
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  // Render different content based on current route
  const renderPageContent = () => {
    switch (currentRoute) {
      case "/inventory":
        return <InventoryPage />;
      // case "/notifications":
      //   return <NotificationsPage />;
      case "/insights":
        return <InsightsPage />;
      // case "/settings":
      //   return <SettingsPage />;
      default:
        return (
          <div className={`min-h-screen relative flex flex-col transition-colors duration-300 ${theme === 'dark'
            ? 'bg-slate-950 text-white'
            : 'bg-gray-50 text-gray-900'
            }`}>
            {/* Header with Logo */}
            <header className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {/* <SidebarTrigger /> */}
                  <h1 className="text-2xl font-bold">AlingAI</h1>
                </div>
                <MiniThemeToggle />
              </div>
            </header>

            {/* Main Content - Responsive Layout */}
            <main className="flex-1 flex items-center justify-center px-6 pb-32">
              <div className="w-full max-w-7xl">
                {/* Desktop Layout - 3 Columns */}
                <div className="hidden lg:grid lg:grid-cols-3 gap-8">
                  {/* Left Column - Stats Cards */}
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 gap-4">
                      <Card className={`border transition-colors duration-300 ${theme === 'dark'
                        ? 'border-purple-500/20 bg-slate-800/50 backdrop-blur-sm'
                        : 'border-purple-200 bg-white/70 backdrop-blur-sm'
                        }`}>
                        <CardContent className="p-4 text-center">
                          <Package className={`mx-auto mb-2 h-8 w-8 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-500'
                            }`} />
                          <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-purple-300' : 'text-purple-800'
                            }`}>{itemsCount ?? "--"}</div>
                          <div className={`text-sm ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'
                            }`}>Kabuuang Items</div>
                        </CardContent>
                      </Card>

                      <Card className={`border transition-colors duration-300 ${theme === 'dark'
                        ? 'border-cyan-500/20 bg-slate-800/50 backdrop-blur-sm'
                        : 'border-cyan-200 bg-white/70 backdrop-blur-sm'
                        }`}>
                        <CardContent className="p-4 text-center">
                          <TrendingUp className={`mx-auto mb-2 h-8 w-8 ${theme === 'dark' ? 'text-cyan-400' : 'text-cyan-500'
                            }`} />
                          <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-cyan-300' : 'text-cyan-800'
                            }`}>{soldCount ?? "--"}</div>
                          <div className={`text-sm ${theme === 'dark' ? 'text-cyan-400' : 'text-cyan-600'
                            }`}>Nabenta Ngayong Araw</div>
                        </CardContent>
                      </Card>

                      <Card className={`border transition-colors duration-300 ${theme === 'dark'
                        ? 'border-red-500/20 bg-slate-800/50 backdrop-blur-sm'
                        : 'border-red-200 bg-white/70 backdrop-blur-sm'
                        }`}>
                        <CardContent className="p-4 text-center">
                          <AlertTriangle className={`mx-auto mb-2 h-8 w-8 ${theme === 'dark' ? 'text-red-400' : 'text-red-500'
                            }`} />
                          <div className={`text-2xl font-bold ${theme === 'dark' ? 'text-red-300' : 'text-red-800'
                            }`}>{lowAlertCount ?? "--"}</div>
                          <div className={`text-sm ${theme === 'dark' ? 'text-red-400' : 'text-red-600'
                            }`}>Mauubos Na</div>
                        </CardContent>
                      </Card>
                    </div>
                  </div>

                  {/* Middle Column - Voice Visualizer */}
                  <div className="flex flex-col items-center justify-center">
                    <div className="flex flex-col items-center space-y-8">
                      {/* Animated Voice Circle */}
                      <div className="relative">
                        {/* Outer glow ring */}
                        <div
                          className={`absolute inset-0 rounded-full transition-all duration-300 blur-xl ${isListening || isProcessing
                            ? 'bg-gradient-to-r from-cyan-500/40 to-purple-500/40'
                            : theme === 'dark'
                              ? 'bg-slate-600/20'
                              : 'bg-gray-300/30'
                            }`}
                          style={{
                            transform: `scale(${1 + amplitude * 0.5})`,
                            width: '280px',
                            height: '280px',
                            left: '50%',
                            top: '50%',
                            marginLeft: '-140px',
                            marginTop: '-140px'
                          }}
                        />

                        {/* Main circle */}
                        <div
                          className={`relative w-64 h-64 rounded-full border-4 transition-all duration-300 cursor-pointer ${isListening || isProcessing
                            ? 'border-cyan-400 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 shadow-2xl shadow-cyan-500/20'
                            : theme === 'dark'
                              ? 'border-slate-600 bg-slate-800/50 hover:border-slate-500'
                              : 'border-gray-300 bg-white/80 shadow-lg hover:border-gray-400'
                            }`}
                          style={{
                            transform: `scale(${1 + amplitude * 0.1})`,
                          }}
                          onClick={handleVoiceInput}
                        >
                          {/* Inner animated waves */}
                          <div className="absolute inset-4 rounded-full overflow-hidden">
                            <div
                              className={`absolute inset-0 rounded-full transition-all duration-150 ${isListening || isProcessing
                                ? 'bg-gradient-to-r from-cyan-400/40 to-purple-400/40'
                                : theme === 'dark'
                                  ? 'bg-slate-600/20'
                                  : 'bg-gray-200/40'
                                }`}
                              style={{
                                transform: `scale(${amplitude})`,
                                filter: 'blur(2px)'
                              }}
                            />
                            <div
                              className={`absolute inset-2 rounded-full transition-all duration-200 ${isListening || isProcessing
                                ? 'bg-gradient-to-r from-cyan-300/60 to-purple-300/60'
                                : theme === 'dark'
                                  ? 'bg-slate-500/30'
                                  : 'bg-gray-300/50'
                                }`}
                              style={{
                                transform: `scale(${amplitude * 0.8})`,
                                filter: 'blur(1px)'
                              }}
                            />
                          </div>

                          {/* Center microphone icon */}
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Mic
                              size={40}
                              className={`transition-colors duration-300 ${isListening || isProcessing
                                ? 'text-white'
                                : theme === 'dark'
                                  ? 'text-slate-400'
                                  : 'text-gray-500'
                                }`}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Location and Status */}
                      <div className="text-center space-y-2">

                        <h2 className={`text-2xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'
                          }`}>Parang tsismisan lang</h2>
                        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs transition-colors duration-300 ${isListening
                          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                          : isProcessing
                            ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                            : theme === 'dark'
                              ? 'bg-slate-600/20 text-slate-400 border border-slate-600/30'
                              : 'bg-gray-200/60 text-gray-600 border border-gray-300/40'
                          }`}>
                          <div className={`w-2 h-2 rounded-full ${isListening
                            ? 'bg-cyan-400 animate-pulse'
                            : isProcessing
                              ? 'bg-purple-400 animate-pulse'
                              : theme === 'dark'
                                ? 'bg-slate-400'
                                : 'bg-gray-500'
                            }`} />
                          {isProcessing ? 'Processing...' : isListening ? 'Nakikinig...' : 'Pindutin at Magsalita'}
                        </div>
                      </div>

                      {/* Error Messages */}
                      {voiceError && (
                        <div className={`mt-4 rounded-md border p-3 ${theme === 'dark'
                          ? 'border-red-500/30 bg-red-950/50 text-red-300'
                          : 'border-red-200 bg-red-50 text-red-700'
                          }`}>
                          <p className="text-sm">{voiceError}</p>
                        </div>
                      )}

                      {recordingError && (
                        <div className={`mt-4 rounded-md border p-3 ${theme === 'dark'
                          ? 'border-red-500/30 bg-red-950/50 text-red-300'
                          : 'border-red-200 bg-red-50 text-red-700'
                          }`}>
                          <p className="text-sm">Recording Error: {recordingError}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column - Date and Activities */}
                  <div className="flex flex-col space-y-6">
                    {/* Date Card */}
                    <Card className={`border transition-colors duration-300 ${theme === 'dark'
                      ? 'border-slate-600/30 bg-slate-800/50 backdrop-blur-sm'
                      : 'border-gray-200 bg-white/70 backdrop-blur-sm'
                      }`}>
                      <CardContent className="p-6 text-center">
                        <h3 className="text-lg font-semibold mb-2">{new Date().toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric"
                        })}</h3>
                        <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-gray-500'
                          }`}>{new Date().toLocaleDateString("en-US", {
                            weekday: "long"
                          })}</p>
                      </CardContent>
                    </Card>

                    {/* Activities Panel */}
                    <Card className={`border transition-colors duration-300 max-h-[450px] overflow-y-auto ${theme === 'dark'
                      ? 'border-slate-600/30 bg-slate-800/50 backdrop-blur-sm'
                      : 'border-gray-200 bg-white/70 backdrop-blur-sm'
                      }`}>
                      <CardHeader>
                        <CardTitle className={`flex items-center gap-2 ${theme === 'dark' ? 'text-white' : 'text-gray-900'
                          }`}>
                          ⭐ Kamakailang Aktibidad
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {loading ? (
                          <div className={`text-center ${theme === 'dark' ? 'text-slate-400' : 'text-gray-500'
                            }`}>Naglo-load ng mga aktibidad...</div>
                        ) : recentCommands.length === 0 ? (
                          <div className={`text-center ${theme === 'dark' ? 'text-slate-400' : 'text-gray-500'
                            }`}>Walang kamakailang aktibidad</div>
                        ) : (
                          recentCommands.slice(0, 3).map((command, index) => (
                            <div
                              key={index}
                              className={`flex items-center justify-between rounded-lg gap-2 p-3 transition-colors duration-300 ${command.operation.toLowerCase() === "add"
                                ? theme === 'dark'
                                  ? "bg-purple-500/20 border border-purple-500/30"
                                  : "bg-purple-50 border border-purple-200"
                                : theme === 'dark'
                                  ? "bg-cyan-500/20 border border-cyan-500/30"
                                  : "bg-cyan-50 border border-cyan-200"
                                }`}
                            >
                              <div>
                                <Badge
                                  className={`space-x-2 ${command.operation.toLowerCase() === "add"
                                    ? theme === 'dark'
                                      ? "bg-purple-500/30 text-purple-300 border-purple-500/50"
                                      : "bg-purple-100 text-purple-800 border-purple-200"
                                    : theme === 'dark'
                                      ? "bg-cyan-500/30 text-cyan-300 border-cyan-500/50"
                                      : "bg-cyan-100 text-cyan-800 border-cyan-200"
                                    }`}
                                >
                                  {command.operation.toLowerCase() === "add" ? "Restock" : "Sold"}
                                  {/* {command.items.map((item, itemIndex) => (
                                  <span key={itemIndex}>
                                    {command.operation.toLowerCase() === "add"
                                      ? `Restock - ${item.quantity}x`
                                      : `Sold - ${item.quantity}x`}
                                  </span>
                                ))} */}
                                </Badge>
                                <p
                                  className={`font-medium ${command.operation.toLowerCase() === "add"
                                    ? theme === 'dark' ? 'text-purple-300' : 'text-purple-800'
                                    : theme === 'dark' ? 'text-cyan-300' : 'text-cyan-800'
                                    }`}
                                >
                                  {command.items.map((item, itemIndex) => (
                                    <span key={itemIndex}>
                                      {item.quantity}x {item.name} - ₱{(item.price * item.quantity).toFixed(2)}
                                      {itemIndex < command.items.length - 1 ? ", " : ""}
                                    </span>
                                  ))}
                                </p>
                                <p
                                  className={`text-sm ${command.operation.toLowerCase() === "add"
                                    ? theme === 'dark' ? 'text-purple-400' : 'text-purple-600'
                                    : theme === 'dark' ? 'text-cyan-400' : 'text-cyan-600'
                                    }`}
                                >
                                  "{command.transcribedText || "No transcription available"}"
                                </p>
                              </div>
                            </div>
                          ))
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </div>

                {/* Mobile Layout - Stacked */}
                <div className="lg:hidden space-y-8">
                  {/* Voice Visualizer - Top */}
                  <div className="flex justify-center">
                    <div className="flex flex-col items-center space-y-8">
                      {/* Animated Voice Circle - Mobile */}
                      <div className="relative">
                        {/* Outer glow ring */}
                        <div
                          className={`absolute inset-0 rounded-full transition-all duration-300 blur-xl ${isListening || isProcessing
                            ? 'bg-gradient-to-r from-cyan-500/40 to-purple-500/40'
                            : theme === 'dark'
                              ? 'bg-slate-600/20'
                              : 'bg-gray-300/30'
                            }`}
                          style={{
                            transform: `scale(${1 + amplitude * 0.5})`,
                            width: '200px',
                            height: '200px',
                            left: '50%',
                            top: '50%',
                            marginLeft: '-100px',
                            marginTop: '-100px'
                          }}
                        />

                        {/* Main circle - Mobile */}
                        <div
                          className={`relative w-48 h-48 rounded-full border-4 transition-all duration-300 cursor-pointer ${isListening || isProcessing
                            ? 'border-cyan-400 bg-gradient-to-r from-cyan-500/20 to-purple-500/20 shadow-2xl shadow-cyan-500/20'
                            : theme === 'dark'
                              ? 'border-slate-600 bg-slate-800/50 hover:border-slate-500'
                              : 'border-gray-300 bg-white/80 shadow-lg hover:border-gray-400'
                            }`}
                          style={{
                            transform: `scale(${1 + amplitude * 0.1})`,
                          }}
                          onClick={handleVoiceInput}
                        >
                          {/* Inner animated waves */}
                          <div className="absolute inset-4 rounded-full overflow-hidden">
                            <div
                              className={`absolute inset-0 rounded-full transition-all duration-150 ${isListening || isProcessing
                                ? 'bg-gradient-to-r from-cyan-400/40 to-purple-400/40'
                                : theme === 'dark'
                                  ? 'bg-slate-600/20'
                                  : 'bg-gray-200/40'
                                }`}
                              style={{
                                transform: `scale(${amplitude})`,
                                filter: 'blur(2px)'
                              }}
                            />
                            <div
                              className={`absolute inset-2 rounded-full transition-all duration-200 ${isListening || isProcessing
                                ? 'bg-gradient-to-r from-cyan-300/60 to-purple-300/60'
                                : theme === 'dark'
                                  ? 'bg-slate-500/30'
                                  : 'bg-gray-300/50'
                                }`}
                              style={{
                                transform: `scale(${amplitude * 0.8})`,
                                filter: 'blur(1px)'
                              }}
                            />
                          </div>

                          {/* Center microphone icon */}
                          <div className="absolute inset-0 flex items-center justify-center">
                            <Mic
                              size={32}
                              className={`transition-colors duration-300 ${isListening || isProcessing
                                ? 'text-white'
                                : theme === 'dark'
                                  ? 'text-slate-400'
                                  : 'text-gray-500'
                                }`}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Location and Status - Mobile */}
                      <div className="text-center space-y-2">
                        <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-gray-500'
                          }`}>Pindutin at Magsalita</p>
                        <h2 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-gray-900'
                          }`}>Parang tsismisan lang</h2>
                        <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs transition-colors duration-300 ${isListening
                          ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                          : isProcessing
                            ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                            : theme === 'dark'
                              ? 'bg-slate-600/20 text-slate-400 border border-slate-600/30'
                              : 'bg-gray-200/60 text-gray-600 border border-gray-300/40'
                          }`}>
                          <div className={`w-2 h-2 rounded-full ${isListening
                            ? 'bg-cyan-400 animate-pulse'
                            : isProcessing
                              ? 'bg-purple-400 animate-pulse'
                              : theme === 'dark'
                                ? 'bg-slate-400'
                                : 'bg-gray-500'
                            }`} />
                          {isProcessing ? 'Processing...' : isListening ? 'Listening...' : 'Tap to speak'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Stats Cards - One Row Mobile */}
                  <div className="grid grid-cols-3 gap-4">
                    <Card className={`border transition-colors duration-300 ${theme === 'dark'
                      ? 'border-purple-500/20 bg-slate-800/50 backdrop-blur-sm'
                      : 'border-purple-200 bg-white/70 backdrop-blur-sm'
                      }`}>
                      <CardContent className="p-3 text-center">
                        <Package className={`mx-auto mb-1 h-6 w-6 ${theme === 'dark' ? 'text-purple-400' : 'text-purple-500'
                          }`} />
                        <div className={`text-lg font-bold ${theme === 'dark' ? 'text-purple-300' : 'text-purple-800'
                          }`}>{itemsCount ?? "--"}</div>
                        <div className={`text-xs ${theme === 'dark' ? 'text-purple-400' : 'text-purple-600'
                          }`}>Items</div>
                      </CardContent>
                    </Card>

                    <Card className={`border transition-colors duration-300 ${theme === 'dark'
                      ? 'border-cyan-500/20 bg-slate-800/50 backdrop-blur-sm'
                      : 'border-cyan-200 bg-white/70 backdrop-blur-sm'
                      }`}>
                      <CardContent className="p-3 text-center">
                        <TrendingUp className={`mx-auto mb-1 h-6 w-6 ${theme === 'dark' ? 'text-cyan-400' : 'text-cyan-500'
                          }`} />
                        <div className={`text-lg font-bold ${theme === 'dark' ? 'text-cyan-300' : 'text-cyan-800'
                          }`}>{soldCount ?? "--"}</div>
                        <div className={`text-xs ${theme === 'dark' ? 'text-cyan-400' : 'text-cyan-600'
                          }`}>Sold</div>
                      </CardContent>
                    </Card>

                    <Card className={`border transition-colors duration-300 ${theme === 'dark'
                      ? 'border-red-500/20 bg-slate-800/50 backdrop-blur-sm'
                      : 'border-red-200 bg-white/70 backdrop-blur-sm'
                      }`}>
                      <CardContent className="p-3 text-center">
                        <AlertTriangle className={`mx-auto mb-1 h-6 w-6 ${theme === 'dark' ? 'text-red-400' : 'text-red-500'
                          }`} />
                        <div className={`text-lg font-bold ${theme === 'dark' ? 'text-red-300' : 'text-red-800'
                          }`}>{lowAlertCount ?? "--"}</div>
                        <div className={`text-xs ${theme === 'dark' ? 'text-red-400' : 'text-red-600'
                          }`}>Low</div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Date and Activities - Bottom Mobile */}
                  <div className="space-y-6">
                    {/* Date Card Mobile */}
                    <Card className={`border transition-colors duration-300 ${theme === 'dark'
                      ? 'border-slate-600/30 bg-slate-800/50 backdrop-blur-sm'
                      : 'border-gray-200 bg-white/70 backdrop-blur-sm'
                      }`}>
                      <CardContent className="p-4 text-center">
                        <h3 className="text-lg font-semibold mb-1">{new Date().toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric"
                        })}</h3>
                        <p className={`text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-gray-500'
                          }`}>{new Date().toLocaleDateString("en-US", {
                            weekday: "long"
                          })}</p>
                      </CardContent>
                    </Card>

                    {/* Recent Activity Mobile */}
                    <Card className={`border transition-colors duration-300 ${theme === 'dark'
                      ? 'border-slate-600/30 bg-slate-800/50 backdrop-blur-sm'
                      : 'border-gray-200 bg-white/70 backdrop-blur-sm'
                      }`}>
                      <CardHeader>
                        <CardTitle className={`flex items-center gap-2 text-base ${theme === 'dark' ? 'text-white' : 'text-gray-900'
                          }`}>
                          ⭐ Recent Activities
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {loading ? (
                          <div className={`text-center text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-gray-500'
                            }`}>Loading activities...</div>
                        ) : recentCommands.length === 0 ? (
                          <div className={`text-center text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-gray-500'
                            }`}>No recent activities</div>
                        ) : (
                          <div className={`text-center text-sm ${theme === 'dark' ? 'text-slate-400' : 'text-gray-500'
                            }`}>Voice transactions will appear here</div>
                        )}
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </div>
            </main>

            {/* Voice Command Result Modal */}
            {voiceResult && (
              <div className="bg-opacity-50 fixed inset-0 z-50 flex h-full items-center justify-center bg-black/30 p-4">
                <VoiceCommandResult
                  result={voiceResult}
                  isPending={saveMutation.isPending}
                  onConfirm={() => saveMutation.mutate()}
                  onCancel={handleCancelVoiceCommand}
                />
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>{renderPageContent()}</SidebarInset>
      {/* <VoiceCommandPage /> */}
    </SidebarProvider>
  );
}
