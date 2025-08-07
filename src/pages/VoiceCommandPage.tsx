import { VoiceCommandResult } from "@/components/VoiceCommandResult";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { db } from "@/lib/firebase";
import { processVoiceCommand } from "@/services/voice-command-api";
import type { AIPromptResponse } from "@/types/voice-command";
import { useMutation } from "@tanstack/react-query";
import {
  collection,
  doc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { useEffect, useState } from "react";

export function VoiceCommandPage() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<AIPromptResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedCommands, setSavedCommands] = useState<AIPromptResponse[]>([]);

  useEffect(() => {
    const q = query(collection(db, "transactions"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {});
    return () => unsubscribe();
  }, []);

  const handleRecordingComplete = async (audioBlob: Blob) => {
    setIsProcessing(true);
    setError(null);

    try {
      const commandResult = await processVoiceCommand(audioBlob);
      setResult(commandResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to process voice command");
    } finally {
      setIsProcessing(false);
    }
  };

  // const handleConfirm = () => {
  //   if (result) {
  //     // setSavedCommands(prev => [...prev, result]);

  //     setResult(null);
  //     // Here you would typically save to your database
  //     console.log("Saving to database:", result);
  //   }
  // };

  const saveMutation = useMutation({
    mutationFn: async (newCommand: AIPromptResponse) => {
      if (result) {
        setResult(null);
        await setDoc(doc(collection(db, "transactions")), {
          items: result.items,
          createdAt: serverTimestamp(),
          include: result.operation === "SUBTRACT",
        });
        console.log("Saving to database:", newCommand);
      }
    },
  });

  const handleCancel = () => {
    setResult(null);
  };

  const handleReset = () => {
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 text-center">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">Voice Command Inventory</h1>
          <p className="text-gray-600">Record voice commands to log sales and restocking</p>
        </div>

        <div className="mb-8">
          {!result ? (
            <div className="rounded-lg bg-white p-8 shadow-lg">
              <VoiceRecorder
                onRecordingComplete={handleRecordingComplete}
                isProcessing={isProcessing}
              />

              {error && (
                <div className="mt-6 rounded-md border border-red-200 bg-red-50 p-4">
                  <p className="text-center text-red-700">{error}</p>
                  <button
                    onClick={handleReset}
                    className="mt-2 w-full text-sm text-red-600 underline hover:text-red-800"
                  >
                    Try Again
                  </button>
                </div>
              )}
            </div>
          ) : (
            <VoiceCommandResult
              result={result}
              onConfirm={() => saveMutation.mutate(result)}
              onCancel={handleCancel}
            />
          )}
        </div>

        {/* Examples section */}
        <div className="mb-8 rounded-lg bg-white p-6 shadow-lg">
          <h2 className="mb-4 text-xl font-semibold">Example Commands</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="mb-2 font-medium text-green-700">Restocking (ADD)</h3>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>"Bumili ako ng tatlong dosena ng itlog"</li>
                <li>"I bought 5 packs of rice today"</li>
                <li>"May bagong stock ng 10 sardinas"</li>
              </ul>
            </div>
            <div>
              <h3 className="mb-2 font-medium text-blue-700">Sales (SUBTRACT)</h3>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>"Tatlong Coke binenta ko ngayon"</li>
                <li>"Sold 2 breads and 1 milk"</li>
                <li>"Nabenta ko yung dalawang kape"</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Recent commands */}
        {savedCommands.length > 0 && (
          <div className="rounded-lg bg-white p-6 shadow-lg">
            <h2 className="mb-4 text-xl font-semibold">Recent Commands</h2>
            <div className="space-y-3">
              {savedCommands
                .slice(-5)
                .reverse()
                .map((command, index) => (
                  <div key={index} className="rounded-md bg-gray-50 p-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <span
                          className={`inline-block rounded-full px-2 py-1 text-xs font-medium ${
                            command.operation.toLowerCase() === "add"
                              ? "bg-green-100 text-green-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {command.operation.toLowerCase() === "add" ? "RESTOCK" : "SOLD"}
                        </span>
                        <div className="mt-2">
                          {command.items.map((item, itemIndex) => (
                            <span key={itemIndex} className="text-sm text-gray-700">
                              {item.quantity}x {item.name}
                              {itemIndex < command.items.length - 1 ? ", " : ""}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
