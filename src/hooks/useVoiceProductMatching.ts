import { useState } from "react";
import { useItems } from "@/contexts/items-context";
import { useLiveSession } from "@/hooks/useLiveSession";
import { getItemByName } from "@/services/inventory-service";
import { useTempTransactions } from "@/stores/useTempTransactions";
import { processVoiceCommand } from "@/services/voice-command-api";
import type { ItemInput } from "@/types/global";

export function useVoiceProductMatching() {
  const { items } = useItems();
  const { sessionProducts } = useLiveSession();
  const { addTransaction: addTempTransaction } = useTempTransactions.getState();
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Process voice command with enhanced product matching
  const processVoiceWithMatching = async (transcribedText: string) => {
    setIsProcessing(true);
    setError(null);

    try {
      // Process the voice command
      const commandResult = await processVoiceCommand(transcribedText);

      // Enhanced product matching algorithm
      const matchedItems = await Promise.all(
        commandResult.items.map(async (item) => {
          // Try exact match by name first
          let foundItem = await getItemByName(item.name);

          // If not found or not in session products, try fuzzy matching
          if (!foundItem || !foundItem.id || !sessionProducts.includes(foundItem.id)) {
            const sessionItems = items?.filter((i) => i.id && sessionProducts.includes(i.id)) || [];

            // Try different matching strategies
            const lowerName = item.name.toLowerCase();

            // 1. Check for partial match in either direction
            const partialMatch = sessionItems.find(
              (i) =>
                i.name.toLowerCase().includes(lowerName) ||
                lowerName.includes(i.name.toLowerCase()),
            );

            // 2. Check for word-by-word match
            const words = lowerName.split(/\s+/);
            const wordMatch =
              !partialMatch &&
              sessionItems.find((i) => {
                const itemWords = i.name.toLowerCase().split(/\s+/);
                return words.some((word) =>
                  itemWords.some((iWord) => iWord.includes(word) || word.includes(iWord)),
                );
              });

            // Use the best match we found
            if (partialMatch) foundItem = partialMatch;
            else if (wordMatch) foundItem = wordMatch;
          }

          if (foundItem && foundItem.id && sessionProducts.includes(foundItem.id)) {
            console.log(`Found matching product: ${foundItem.name} for voice input: ${item.name}`);
            return {
              ...item,
              id: foundItem.id,
              name: foundItem.name,
              sellingPrice: foundItem.sellingPrice,
            };
          }

          console.log(`No matching product found for: ${item.name}`);
          return null;
        }),
      );

      // Filter out nulls
      const validItems = matchedItems.filter(Boolean) as ItemInput[];

      if (validItems.length > 0) {
        // Add to temp transactions
        validItems.forEach((item) => {
          if (item && item.id) {
            addTempTransaction({
              productId: item.id,
              productName: item.name,
              quantity: item.quantity,
              price: item.sellingPrice || 0,
              operation: "subtract",
              customerName: "Anonymous Customer",
            });
          }
        });
        return { success: true, count: validItems.length };
      } else {
        setError("Voice Error: No valid products found in selected session items");
        return { success: false, error: "No valid products found" };
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error";
      setError(`Voice Error: ${errorMessage}`);
      return { success: false, error: errorMessage };
    } finally {
      setIsProcessing(false);
    }
  };

  return {
    processVoiceWithMatching,
    error,
    isProcessing,
    clearError: () => setError(null),
  };
}
