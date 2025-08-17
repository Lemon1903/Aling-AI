import { useMutation } from "@tanstack/react-query";

import { getSubtotal, getTotalPrice } from "@/lib/utils";
import { addItem, addTransaction, getItemByName, updateItem } from "@/services/inventory-service";
import type { TransactionInput, TransactionItem } from "@/types/global";
import type { VoiceCommandOutput } from "@/types/voice-command";

export function useSaveTransaction() {
  return useMutation({
    mutationFn: async (voiceResult: VoiceCommandOutput) => {
      console.log("Saving to database:", voiceResult);

      // Process each item in the voice result
      const itemIds = await Promise.all(
        voiceResult.items.map(async (item) => {
          const foundItem = await getItemByName(item.name);

          if (!foundItem || !foundItem.id) {
            const createdId = await addItem(item);
            return createdId;
          }

          switch (voiceResult.operation) {
            case "add":
              await updateItem(foundItem.id, item);
              break;
            case "subtract":
              const newQuantity = Math.min(foundItem.quantity, item.quantity);
              await updateItem(foundItem.id, { ...item, quantity: -newQuantity });
              break;
          }

          return foundItem.id;
        }),
      );

      // Create transaction object
      const transactionItems: TransactionItem[] = voiceResult.items.map((item, index) => ({
        ...item,
        id: itemIds[index],
        totalPrice: getTotalPrice(item.quantity, item.price),
      }));

      const transaction: TransactionInput = {
        ...voiceResult,
        items: transactionItems,
        subTotal: getSubtotal(transactionItems),
      };

      // Save transaction record
      await addTransaction(transaction);
    },
    onError: (error) => {
      console.error("Error saving transaction:", error);
    },
  });
}
