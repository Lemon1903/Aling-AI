import { useMutation } from "@tanstack/react-query";

import { useLiveMode } from "@/contexts/live-mode-context";
import { getSubtotal, getTotalPrice } from "@/lib/utils";
import { addItem, addTransaction, getItemByName, updateItem } from "@/services/inventory-service";
import type { TransactionInput, TransactionItem } from "@/types/global";
import type { VoiceCommandOutput } from "@/types/voice-command";

export function useSaveTransaction() {
  const { isLive } = useLiveMode();

  return useMutation({
    mutationFn: async (results: VoiceCommandOutput & { sessionId?: string }) => {
      const { sessionId, ...rest } = results;

      console.log("Saving to database:", rest);

      // Process each item in the voice result
      const itemIds = await Promise.all(
        rest.items.map(async (item) => {
          const foundItem = await getItemByName(item.name);

          if (!foundItem || !foundItem.id) {
            const createdId = await addItem(item);
            return createdId;
          }

          switch (rest.operation) {
            case "add":
              const newQuantityA = foundItem.quantity + item.quantity;
              await updateItem(foundItem.id, { ...item, quantity: newQuantityA });
              break;
            case "subtract":
              const newQuantityB = Math.max(0, foundItem.quantity - item.quantity);
              await updateItem(foundItem.id, { ...item, quantity: newQuantityB });
              break;
          }

          return foundItem.id;
        }),
      );

      // Create transaction object
      const transactionItems: TransactionItem[] = rest.items.map((item, index) => ({
        ...item,
        id: itemIds[index],
        totalPrice: getTotalPrice(item.quantity, item.sellingPrice),
      }));

      const transaction: TransactionInput = {
        ...rest,
        items: transactionItems,
        subTotal: getSubtotal(transactionItems),
        mode: isLive ? "live" : "normal",
      };

      // Save transaction record
      await addTransaction(transaction, sessionId);
    },
    onError: (error) => {
      console.error("Error saving transaction:", error);
    },
  });
}
