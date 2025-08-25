// Enhanced Voice Processor Helper
// This helper function can be used to process voice commands with enhanced product matching

import { processVoiceCommand } from "@/services/voice-command-api";
import { getItemByName } from "@/services/inventory-service";
import type { ItemInput } from "@/types/global";

/**
 * Process a voice command with enhanced product matching.
 * This function will try to match product names using various strategies:
 * 1. Exact match by name
 * 2. Partial match (product name includes voice input or vice versa)
 * 3. Word-by-word matching
 */
export async function processVoiceWithEnhancedMatching(
  transcribedText: string,
  sessionProducts: string[],
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  allItems: any[], // Using any to avoid type conflicts
) {
  try {
    // Step 1: Process the basic voice command
    const commandResult = await processVoiceCommand(transcribedText);

    // Step 2: Enhanced product matching
    const matchedItems = await Promise.all(
      commandResult.items.map(async (item) => {
        // Try exact match by name first
        let foundItem = await getItemByName(item.name);

        // If not found or not in session products, try fuzzy matching
        if (!foundItem || !foundItem.id || !sessionProducts.includes(foundItem.id)) {
          // Get all items that are in the session products
          const sessionItems =
            allItems?.filter((i) => i.id && sessionProducts.includes(i.id)) || [];

          if (sessionItems.length === 0) {
            console.log("No session items available for matching");
            return null;
          }

          // Try different matching strategies
          const lowerName = item.name.toLowerCase();

          // 1. Check for partial match in either direction
          const partialMatch = sessionItems.find(
            (i) =>
              i.name.toLowerCase().includes(lowerName) || lowerName.includes(i.name.toLowerCase()),
          );

          // 2. Check for word-by-word match
          const words = lowerName.split(/\s+/).filter((w) => w.length > 2); // Filter very short words
          const wordMatch =
            !partialMatch &&
            words.length > 0 &&
            sessionItems.find((i) => {
              const itemWords = i.name.toLowerCase().split(/\s+/);
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              return words.some((word) =>
                itemWords.some((iWord: string) => iWord.includes(word) || word.includes(iWord)),
              );
            });

          // Use the best match we found
          if (partialMatch) {
            console.log(`Found partial match: "${partialMatch.name}" for "${item.name}"`);
            foundItem = partialMatch;
          } else if (wordMatch) {
            console.log(`Found word match: "${wordMatch.name}" for "${item.name}"`);
            foundItem = wordMatch;
          }
        }

        if (foundItem && foundItem.id && sessionProducts.includes(foundItem.id)) {
          console.log(`Successfully matched: "${foundItem.name}" for voice input: "${item.name}"`);
          return {
            ...item,
            id: foundItem.id,
            name: foundItem.name,
            sellingPrice: foundItem.sellingPrice,
          };
        }

        console.log(`No matching product found for: "${item.name}"`);
        return null;
      }),
    );

    // Filter out nulls
    const validItems = matchedItems.filter(Boolean) as ItemInput[];

    return {
      success: validItems.length > 0,
      items: validItems,
      originalItems: commandResult.items,
      transcribedText,
    };
  } catch (error) {
    console.error("Error in enhanced voice matching:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
      transcribedText,
    };
  }
}
