import { AlertCircle, X } from "lucide-react";
import { useCallback, useRef, useState, useEffect } from "react";

import VoiceRecorder from "@/components/home/VoiceRecorder";
import { useItems } from "@/contexts/items-context";
import { useLiveSession } from "@/hooks/useLiveSession";
import useSpeechToText from "@/hooks/useSpeechToText";
import { useVoiceRecording } from "@/hooks/useVoiceRecording";
import { processVoiceCommand } from "@/services/voice-command-api";
import { useTempTransactions } from "@/stores/useTempTransactions";
import type { ItemInput } from "@/types/global";

// Interface for tracking individual processing sessions
interface ProcessingSession {
  id: string;
  audioBlob: Blob;
  status: "pending" | "transcribing" | "processing" | "completed" | "error";
  error?: string;
}

function LiveVoiceRecorder({ disabled = false }: { disabled?: boolean }) {
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [processingSessions, setProcessingSessions] = useState<ProcessingSession[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const sessionIdCounter = useRef(0);

  const { addTempTransaction, tempTransactions } = useTempTransactions();
  const { isRecording, startRecording, stopRecording, error } = useVoiceRecording();
  const { convertSpeechToText } = useSpeechToText();
  const liveSession = useLiveSession(); // Get the entire hook object
  const { items } = useItems(); // Get items from context instead of database calls

  // Debug: Track session product changes and data loading
  useEffect(() => {
    console.log("LiveVoiceRecorder: Session products updated:", liveSession.sessionProducts);
    console.log("LiveVoiceRecorder: Items context loaded:", items?.length || 0, "items");
    console.log("LiveVoiceRecorder: Session active:", liveSession.isSessionActive);

    // Only set refreshing state if there are session products and items loaded
    // This prevents unnecessary refreshing during initial load
    if (liveSession.sessionProducts.length > 0 && items && items.length > 0) {
      // Check if all session products exist in items context
      const missingProducts = liveSession.sessionProducts.filter(
        (productId) => !items.find((item) => item.id === productId),
      );

      if (missingProducts.length > 0) {
        console.log(
          "LiveVoiceRecorder: Some session products missing from context, refreshing...",
          missingProducts,
        );
        setIsRefreshing(true);

        // Clear refreshing state after a short delay to allow data to stabilize
        const refreshTimeout = setTimeout(() => {
          setIsRefreshing(false);
          console.log("LiveVoiceRecorder: Data refresh completed");
        }, 800);

        return () => {
          clearTimeout(refreshTimeout);
        };
      } else {
        // All products found, no need to refresh
        setIsRefreshing(false);
      }
    }

    // Debug: Log detailed info for each session product using items context
    if (liveSession.sessionProducts.length > 0 && items) {
      console.log("LiveVoiceRecorder: Checking session products against context items:");
      liveSession.sessionProducts.forEach((productId) => {
        const item = items.find((item) => item.id === productId);
        console.log(`  Product ${productId}:`, {
          found: !!item,
          name: item?.name,
          brand: item?.brand,
          category: item?.category,
          variant: item?.variant,
        });
      });
    } else if (liveSession.sessionProducts.length > 0 && !items) {
      console.warn("LiveVoiceRecorder: Session has products but items context is not loaded yet!");
    }
  }, [liveSession.sessionProducts, items, liveSession.isSessionActive]); // Check if any sessions are currently being processed
  const processingCount = processingSessions.filter((session) =>
    ["pending", "transcribing", "processing"].includes(session.status),
  ).length;

  const errorMessage = error || voiceError;

  // Process individual voice command session
  const processVoiceSession = useCallback(
    async (sessionId: string, audioBlob: Blob) => {
      try {
        // Always get the most current session data at processing time
        const currentSessionProducts = liveSession.sessionProducts;
        const isCurrentlyActive = liveSession.isSessionActive;

        console.log(
          `Processing voice session ${sessionId} with current products:`,
          currentSessionProducts,
        );

        // Validate session is still active
        if (!isCurrentlyActive) {
          console.warn(`Session ${sessionId}: Cannot process - session is not active`);
          setProcessingSessions((prev) =>
            prev.map((session) =>
              session.id === sessionId
                ? {
                    ...session,
                    status: "error" as const,
                    error: "Session is not active - voice commands cannot be processed",
                  }
                : session,
            ),
          );
          return;
        }

        // Check if data is currently refreshing
        if (isRefreshing) {
          console.warn(`Session ${sessionId}: Cannot process - data is refreshing`);
          setProcessingSessions((prev) =>
            prev.map((session) =>
              session.id === sessionId
                ? {
                    ...session,
                    status: "error" as const,
                    error: "Data is refreshing - please wait and try again",
                  }
                : session,
            ),
          );
          return;
        }

        // Validate we have items context data and it's properly loaded
        if (!items || items.length === 0) {
          console.warn(
            `Session ${sessionId}: Items context not available or empty. Retrying in 2 seconds...`,
          );

          // Set a temporary error that auto-retries
          setProcessingSessions((prev) =>
            prev.map((session) =>
              session.id === sessionId
                ? {
                    ...session,
                    status: "error" as const,
                    error: "Loading product data... Please try again in a moment.",
                  }
                : session,
            ),
          );

          // Auto-retry after 2 seconds if items still not loaded
          setTimeout(() => {
            if (!items || items.length === 0) {
              setProcessingSessions((prev) =>
                prev.map((session) =>
                  session.id === sessionId
                    ? {
                        ...session,
                        error:
                          "Product data not available - please wait for data to load and try again",
                      }
                    : session,
                ),
              );
            } else {
              // Items are now available, retry processing
              console.log(`Session ${sessionId}: Items now available, retrying processing...`);
              processVoiceSession(sessionId, audioBlob);
            }
          }, 2000);

          return;
        }

        // Validate we have session products and they exist in the items context
        if (!currentSessionProducts || currentSessionProducts.length === 0) {
          console.warn(`Session ${sessionId}: No session products available`);
          setProcessingSessions((prev) =>
            prev.map((session) =>
              session.id === sessionId
                ? {
                    ...session,
                    status: "error" as const,
                    error: "No products available in session",
                  }
                : session,
            ),
          );
          return;
        }

        // Additional check: Ensure session products actually exist in items context
        const foundSessionItems = currentSessionProducts
          .map((id) => items.find((item) => item.id === id))
          .filter(Boolean);

        if (foundSessionItems.length === 0) {
          console.warn(`Session ${sessionId}: Session products not found in items context`);
          setProcessingSessions((prev) =>
            prev.map((session) =>
              session.id === sessionId
                ? {
                    ...session,
                    status: "error" as const,
                    error:
                      "Session products not found in inventory data. Please refresh and try again.",
                  }
                : session,
            ),
          );
          return;
        }

        if (foundSessionItems.length < currentSessionProducts.length) {
          console.warn(
            `Session ${sessionId}: Only ${foundSessionItems.length} of ${currentSessionProducts.length} session products found in context`,
          );
        }

        // Update session status to transcribing
        setProcessingSessions((prev) =>
          prev.map((session) =>
            session.id === sessionId ? { ...session, status: "transcribing" as const } : session,
          ),
        );

        const transcribedText = await convertSpeechToText(audioBlob);

        // Update session status to processing
        setProcessingSessions((prev) =>
          prev.map((session) =>
            session.id === sessionId ? { ...session, status: "processing" as const } : session,
          ),
        );

        // Process the voice command
        const commandResult = await processVoiceCommand(transcribedText);

        // Validate voice command result
        if (!commandResult.items || commandResult.items.length === 0) {
          console.warn(`Session ${sessionId}: No items found in voice command`);
          setProcessingSessions((prev) =>
            prev.map((session) =>
              session.id === sessionId
                ? {
                    ...session,
                    status: "error" as const,
                    error: "No products recognized in voice command",
                  }
                : session,
            ),
          );
          return;
        }

        // Filter items to only include those that exist in session products
        const filteredItems = await Promise.all(
          commandResult.items.map(async (item) => {
            // Get all session product items from context (real-time data)
            const sessionItems = currentSessionProducts
              .map((id) => items?.find((contextItem) => contextItem.id === id))
              .filter(Boolean);

            console.log(
              `Session items for matching:`,
              sessionItems.map((si) => ({
                id: si?.id,
                name: si?.name,
                brand: si?.brand,
                category: si?.category,
                variant: si?.variant,
              })),
            );

            // Convert item name to lowercase for case-insensitive comparison
            const lowerCaseItemName = item.name.toLowerCase();
            console.log(
              `[${sessionId}] Trying to match voice input: "${item.name}" (lowercase: "${lowerCaseItemName}")`,
            );

            // Debug: Show which session items we're matching against
            console.log(
              `[${sessionId}] Session items available for matching:`,
              sessionItems.map((si) => ({
                name: si?.name,
                brand: si?.brand || "(no brand)",
                variant: si?.variant || "(no variant)",
                category: si?.category || "(no category)",
              })),
            );

            // Try to find exact match first (case-insensitive) - by name
            let foundItem = sessionItems.find(
              (sessItem) => sessItem?.name.toLowerCase() === lowerCaseItemName,
            );

            console.log(
              `Exact name match result:`,
              foundItem ? `Found: ${foundItem.name}` : "Not found",
            );

            // If not found by exact name, try partial match by name
            if (!foundItem) {
              foundItem = sessionItems.find(
                (sessItem) =>
                  sessItem?.name.toLowerCase().includes(lowerCaseItemName) ||
                  lowerCaseItemName.includes(sessItem?.name.toLowerCase() || ""),
              );
              console.log(
                `Partial name match result:`,
                foundItem ? `Found: ${foundItem.name}` : "Not found",
              );
            }

            // If still not found, try matching by brand
            if (!foundItem) {
              foundItem = sessionItems.find(
                (sessItem) =>
                  sessItem?.brand &&
                  (sessItem.brand.toLowerCase() === lowerCaseItemName ||
                    sessItem.brand.toLowerCase().includes(lowerCaseItemName) ||
                    lowerCaseItemName.includes(sessItem.brand.toLowerCase())),
              );
              console.log(
                `Brand match result:`,
                foundItem ? `Found: ${foundItem.name} (brand: ${foundItem.brand})` : "Not found",
              );
            }

            // If still not found, try matching by variant
            if (!foundItem) {
              foundItem = sessionItems.find(
                (sessItem) =>
                  sessItem?.variant &&
                  (sessItem.variant.toLowerCase() === lowerCaseItemName ||
                    sessItem.variant.toLowerCase().includes(lowerCaseItemName) ||
                    lowerCaseItemName.includes(sessItem.variant.toLowerCase())),
              );
              console.log(
                `Variant match result:`,
                foundItem
                  ? `Found: ${foundItem.name} (variant: ${foundItem.variant})`
                  : "Not found",
              );
            }

            // If still not found, try matching by category
            if (!foundItem) {
              foundItem = sessionItems.find(
                (sessItem) =>
                  sessItem?.category &&
                  (sessItem.category.toLowerCase() === lowerCaseItemName ||
                    sessItem.category.toLowerCase().includes(lowerCaseItemName) ||
                    lowerCaseItemName.includes(sessItem.category.toLowerCase())),
              );
              console.log(
                `Category match result:`,
                foundItem
                  ? `Found: ${foundItem.name} (category: ${foundItem.category})`
                  : "Not found",
              );
            }

            // Enhanced fuzzy matching - try splitting the voice input and matching individual words
            if (!foundItem) {
              const voiceWords = lowerCaseItemName.split(/\s+/);
              console.log(`Trying fuzzy word matching with words:`, voiceWords);

              foundItem = sessionItems.find((sessItem) => {
                const itemWords = [
                  ...(sessItem?.name.toLowerCase().split(/\s+/) || []),
                  // Only include words if the field exists and is not empty
                  ...(sessItem?.brand ? sessItem.brand.toLowerCase().split(/\s+/) : []),
                  ...(sessItem?.variant ? sessItem.variant.toLowerCase().split(/\s+/) : []),
                  ...(sessItem?.category ? sessItem.category.toLowerCase().split(/\s+/) : []),
                ].filter((word) => word.length > 0); // Remove empty strings

                // Check if any voice word matches any item word
                return voiceWords.some(
                  (voiceWord) =>
                    voiceWord.length > 2 && // Only consider words longer than 2 characters
                    itemWords.some(
                      (itemWord) =>
                        itemWord &&
                        itemWord.length > 0 &&
                        (itemWord.includes(voiceWord) || voiceWord.includes(itemWord)),
                    ),
                );
              });
              console.log(
                `Fuzzy word match result:`,
                foundItem ? `Found: ${foundItem.name}` : "Not found",
              );
            }

            // Only include items that are in the current session products AND have valid ID
            if (foundItem && foundItem.id && currentSessionProducts.includes(foundItem.id)) {
              // Calculate available quantity considering existing temp transactions
              const existingTempQuantity = tempTransactions
                .filter((tx) => tx.productId === foundItem.id)
                .reduce((sum, tx) => sum + tx.quantity, 0);

              const availableQuantity = Math.max(0, foundItem.quantity - existingTempQuantity);

              // Check if the requested quantity is available
              if (item.quantity > availableQuantity) {
                console.warn(
                  `Session ${sessionId}: Insufficient stock for ${foundItem.name}. Available: ${availableQuantity}, Requested: ${item.quantity} (Base stock: ${foundItem.quantity}, Already reserved: ${existingTempQuantity})`,
                );
                return null;
              }

              // Check if quantity is positive
              if (item.quantity <= 0) {
                console.warn(
                  `Session ${sessionId}: Invalid quantity for ${foundItem.name}: ${item.quantity}`,
                );
                return null;
              }

              console.log(
                `Session ${sessionId}: Found matching product: ${foundItem.name} (Available: ${availableQuantity}, Requested: ${item.quantity})`,
              );
              return {
                ...item,
                id: foundItem.id,
                name: foundItem.name, // Use the actual item name from the database
                brand: foundItem.brand, // Include brand information
                category: foundItem.category, // Include category information
                variant: foundItem.variant, // Include variant information
                sellingPrice: foundItem.sellingPrice,
                quantity: Math.min(item.quantity, availableQuantity), // Ensure we don't exceed available stock
              };
            }

            console.log(`Session ${sessionId}: Product not found or not in session: ${item.name}`);
            return null;
          }),
        );

        // Remove null items
        const validItems = filteredItems.filter(Boolean) as ItemInput[];

        // If we have valid items, add to temporary transactions
        if (validItems.length > 0) {
          // Extract customer name from voice command result, fallback to "Anonymous Customer"
          const customerName = commandResult.customerName || "Anonymous Customer";

          // Add to temporary transactions store without showing confirmation dialog
          validItems.forEach((item) => {
            if (item && item.id) {
              addTempTransaction({
                productId: item.id,
                productName: item.name,
                quantity: item.quantity,
                price: item.sellingPrice || 0,
                operation: "subtract",
                customerName: customerName,
                // Include additional product details
                brand: item.brand,
                category: item.category,
                variant: item.variant,
              });
            }
          });

          console.log(
            `Session ${sessionId}: Added ${validItems.length} valid items to temp transactions for customer: ${customerName}`,
          );

          // Mark session as completed
          setProcessingSessions((prev) =>
            prev.map((session) =>
              session.id === sessionId ? { ...session, status: "completed" as const } : session,
            ),
          );
        } else {
          // Mark session with error if no valid items found
          setProcessingSessions((prev) =>
            prev.map((session) =>
              session.id === sessionId
                ? {
                    ...session,
                    status: "error" as const,
                    error: "No valid products found in selected session items",
                  }
                : session,
            ),
          );
          return;
        }

        // Remove completed session after 3 seconds
        setTimeout(() => {
          setProcessingSessions((prev) => prev.filter((session) => session.id !== sessionId));
        }, 3000);
      } catch (error) {
        console.error(`Error processing voice session ${sessionId}:`, error);
        setProcessingSessions((prev) =>
          prev.map((session) =>
            session.id === sessionId
              ? {
                  ...session,
                  status: "error" as const,
                  error: error instanceof Error ? error.message : "Unknown error",
                }
              : session,
          ),
        );

        // Remove error session after 5 seconds
        setTimeout(() => {
          setProcessingSessions((prev) => prev.filter((session) => session.id !== sessionId));
        }, 5000);
      }
    },
    [convertSpeechToText, addTempTransaction, liveSession, tempTransactions, items, isRefreshing],
  );

  const handleStopAndProcess = async () => {
    try {
      // Check if recording is actually in progress before trying to stop
      if (!isRecording) {
        console.log("No recording in progress, ignoring stop request");
        return;
      }

      // Pre-flight checks before processing
      if (!liveSession.isSessionActive) {
        console.warn("Session is not active, cannot process voice command");
        setVoiceError("Session is not active - please start a live session first");
        return;
      }

      if (isRefreshing) {
        console.warn("Data is refreshing, cannot process voice command");
        setVoiceError("Data is refreshing - please wait a moment and try again");
        return;
      }

      if (!items || items.length === 0) {
        console.warn("Items context not loaded, cannot process voice command");
        setVoiceError("Product data not loaded - please wait and try again");
        return;
      }

      if (!liveSession.sessionProducts || liveSession.sessionProducts.length === 0) {
        console.warn("No session products available, cannot process voice command");
        setVoiceError("No products in session - please add products first");
        return;
      }

      const audioBlob = await stopRecording();

      // Log current session state at the time of processing
      console.log("handleStopAndProcess: Current session state at stop time:", {
        sessionProducts: liveSession.sessionProducts,
        isActive: liveSession.isSessionActive,
        itemsLength: items?.length || 0,
        timestamp: new Date().toISOString(),
      });

      // Create new processing session
      const sessionId = `session_${++sessionIdCounter.current}_${Date.now()}`;
      const newSession: ProcessingSession = {
        id: sessionId,
        audioBlob,
        status: "pending",
      };

      // Add to processing queue
      setProcessingSessions((prev) => [...prev, newSession]);

      // Start processing this session (non-blocking)
      processVoiceSession(sessionId, audioBlob);

      // Clear any previous errors since we're processing new audio
      setVoiceError(null);
    } catch (error) {
      console.error("Error handling voice recording:", error);

      // Only show error if it's not the "no recording in progress" error
      if (error instanceof Error && !error.message.includes("No recording in progress")) {
        setVoiceError(`Voice Error: ${error.message}`);
      } else {
        console.log(
          "Ignoring 'no recording in progress' error - this is expected in multi-recording mode",
        );
      }
    }
  };

  const handleCancel = () => {
    setVoiceError(null);

    // Only try to stop recording if there's actually a recording in progress
    if (isRecording) {
      try {
        stopRecording();
      } catch (error) {
        console.log("Error stopping recording during cancel:", error);
        // Don't show error to user for cancel operations
      }
    }
  };

  // Function to remove a specific error session
  const removeErrorSession = (sessionId: string) => {
    setProcessingSessions((prev) => prev.filter((session) => session.id !== sessionId));
  };

  return (
    <div>
      {/* Show loading message if items context is not loaded or data is refreshing */}
      {(!items || items.length === 0 || isRefreshing) && (
        <div className="mb-4 flex items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800 dark:border-blue-800/30 dark:bg-blue-900/20 dark:text-blue-300">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"></div>
          <span>{isRefreshing ? "Refreshing product data..." : "Loading product data..."}</span>
        </div>
      )}

      {/* Always allow new recordings, even while processing */}
      <VoiceRecorder
        isRecording={isRecording}
        errorMessage={errorMessage}
        disabled={disabled || !items || items.length === 0 || isRefreshing} // Disable if items not loaded or refreshing
        onRecord={startRecording}
        onStop={handleStopAndProcess}
        onCancel={handleCancel}
      />

      {/* Processing Status */}
      {processingCount > 0 && (
        <div className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800 dark:border-blue-800/30 dark:bg-blue-900/20 dark:text-blue-300">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-600 border-t-transparent"></div>
          <span>
            Processing {processingCount} voice command{processingCount > 1 ? "s" : ""}...
          </span>
        </div>
      )}

      {/* Error Sessions Display */}
      {processingSessions.some((session) => session.status === "error") && (
        <div className="mt-2 space-y-2">
          {processingSessions
            .filter((session) => session.status === "error")
            .map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800 dark:border-red-800/30 dark:bg-red-900/20 dark:text-red-300"
              >
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  <span>Voice Error: {session.error}</span>
                </div>
                <button
                  onClick={() => removeErrorSession(session.id)}
                  className="flex h-5 w-5 items-center justify-center rounded-full hover:bg-red-200 dark:hover:bg-red-800/50"
                  aria-label="Close error"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
        </div>
      )}

      {/* Disabled Message */}
      {(disabled || isRefreshing) && (
        <div className="mt-4 flex items-center justify-center gap-2 rounded-lg border border-yellow-200 bg-yellow-50 p-3 text-sm text-yellow-800 dark:border-yellow-800/30 dark:bg-yellow-900/20 dark:text-yellow-300">
          <AlertCircle className="h-4 w-4" />
          <span>
            {isRefreshing
              ? "Data is refreshing - voice commands are temporarily disabled"
              : "Select products and start broadcasting to use voice commands"}
          </span>
        </div>
      )}
    </div>
  );
}

export default LiveVoiceRecorder;
