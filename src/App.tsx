"use client";

import { AppSidebar } from "@/components/app-sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { VoiceCommandResult } from "@/components/VoiceCommandResult";
import { useVoiceRecording } from "@/hooks/useVoiceRecording";
import { processVoiceCommand } from "@/services/voice-command-api";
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

  const { startRecording, stopRecording, error: recordingError } = useVoiceRecording();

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
          <div className="ml-0 min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50 md:ml-44">
            <header className="border-b border-orange-100 bg-white/80 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-4">
                <SidebarTrigger />
                <div>
                  <h1 className="text-2xl font-bold text-orange-800">Kita-Bodega</h1>
                  <p className="text-sm text-orange-600">{currentDate}</p>
                </div>
              </div>
            </header>

            <main className="space-y-6 p-4">
              {/* Welcome Section */}
              <Card className="border-0 bg-gradient-to-r from-orange-400 to-yellow-400 text-white">
                <CardContent className="p-6">
                  <h2 className="mb-2 text-xl font-semibold">Maligayang umaga!</h2>
                  <p className="text-orange-100">Paano ka namin matutulungan ngayong araw?</p>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Card className="border-orange-200 bg-white/70 backdrop-blur-sm">
                  <CardContent className="p-4 text-center">
                    <Package className="mx-auto mb-2 h-8 w-8 text-orange-500" />
                    <div className="text-2xl font-bold text-orange-800">{itemsCount ?? "--"}</div>
                    <div className="text-sm text-orange-600">Kabuuang Items</div>
                  </CardContent>
                </Card>

                <Card className="border-green-200 bg-white/70 backdrop-blur-sm">
                  <CardContent className="p-4 text-center">
                    <TrendingUp className="mx-auto mb-2 h-8 w-8 text-green-500" />
                    <div className="text-2xl font-bold text-green-800">{soldCount ?? "--"}</div>
                    <div className="text-sm text-green-600">Nabenta Ngayong Araw</div>
                  </CardContent>
                </Card>

                <Card className="border-red-200 bg-white/70 backdrop-blur-sm">
                  <CardContent className="p-4 text-center">
                    <AlertTriangle className="mx-auto mb-2 h-8 w-8 text-red-500" />
                    <div className="text-2xl font-bold text-red-800">{lowAlertCount ?? "--"}</div>
                    <div className="text-sm text-red-600">Mauubos Na</div>
                  </CardContent>
                </Card>
              </div>

              {/* Voice Input Section */}
              <Card className="border-orange-200 bg-white/70 backdrop-blur-sm">
                <CardContent className="p-6 text-center">
                  <Button
                    onClick={handleVoiceInput}
                    size="lg"
                    className={`h-16 w-full text-lg font-semibold transition-all duration-300 ${
                      isProcessing
                        ? "cursor-not-allowed bg-gray-400"
                        : isListening
                          ? "animate-pulse bg-red-500 hover:bg-red-600"
                          : "bg-orange-500 hover:bg-orange-600"
                    }`}
                  >
                    <Mic className="mr-3 h-6 w-6" />
                    {isProcessing
                      ? "Pinoproseso..."
                      : isListening
                        ? "Nakikinig... (Click para itigil)"
                        : "Mag-log gamit ang boses"}
                  </Button>
                  <p className="mt-3 text-sm text-orange-600">
                    Sabihin lang: "Dagdag 10 Coke" o "Nabenta 5 Lucky Me"
                  </p>

                  {voiceError && (
                    <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3">
                      <p className="text-sm text-red-700">{voiceError}</p>
                    </div>
                  )}

                  {recordingError && (
                    <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-3">
                      <p className="text-sm text-red-700">Recording Error: {recordingError}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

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

              {/* Manual Logging */}
              {/* <Card className="bg-white/70 backdrop-blur-sm border-orange-200">
                <CardHeader>
                  <CardTitle className="text-orange-800 flex items-center gap-2">
                    <Plus className="h-5 w-5" />
                    Manual na Pag-log
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button variant="outline" className="w-full justify-start border-orange-200 hover:bg-orange-50">
                    <Plus className="h-4 w-4 mr-2" />
                    Magdagdag ng Bagong Item
                  </Button>
                  <Button variant="outline" className="w-full justify-start border-green-200 hover:bg-green-50">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    I-log ang Benta
                  </Button>
                  <Button variant="outline" className="w-full justify-start border-blue-200 hover:bg-blue-50">
                    <Package className="h-4 w-4 mr-2" />
                    Mag-restock
                  </Button>
                </CardContent>
              </Card> */}

              {/* Recent Activity */}
              <Card className="border-orange-200 bg-white/70 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-orange-800">Kamakailang Aktibidad</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {loading ? (
                    <div className="text-center text-gray-500">Naglo-load ng mga aktibidad...</div>
                  ) : recentCommands.length === 0 ? (
                    <div className="text-center text-gray-500">Walang kamakailang aktibidad</div>
                  ) : (
                    recentCommands.slice(0, 3).map((command, index) => (
                      <div
                        key={index}
                        className={`flex items-center justify-between rounded-lg p-3 ${
                          command.operation.toLowerCase() === "add" ? "bg-blue-50" : "bg-green-50"
                        }`}
                      >
                        <div>
                          <p
                            className={`font-medium ${
                              command.operation.toLowerCase() === "add"
                                ? "text-blue-800"
                                : "text-green-800"
                            }`}
                          >
                            {/* {command.operation.toLowerCase() === 'add' ? 'Nag-restock: ' : 'Nabenta: '} */}
                            {command.items.map((item, itemIndex) => (
                              <span key={itemIndex}>
                                {item.name} - ₱{(item.price * item.quantity).toFixed(2)}
                                {itemIndex < command.items.length - 1 ? ", " : ""}
                              </span>
                            ))}
                          </p>
                          <p
                            className={`text-sm ${
                              command.operation.toLowerCase() === "add"
                                ? "text-blue-600"
                                : "text-green-600"
                            }`}
                          >
                            "{command.transcribedText || "No transcription available"}"
                          </p>
                        </div>
                        <Badge
                          className={`space-x-2 ${
                            command.operation.toLowerCase() === "add"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          {command.items.map((item, itemIndex) => (
                            <span key={itemIndex}>
                              {command.operation.toLowerCase() === "add"
                                ? `Restock - ${item.quantity}x`
                                : `Sold - ${item.quantity}x`}
                            </span>
                          ))}
                        </Badge>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </main>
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
