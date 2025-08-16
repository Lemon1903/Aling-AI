import {
    addDoc,
    collection,
    getDocs,
    increment,
    query,
    serverTimestamp,
    updateDoc,
    where,
} from "firebase/firestore";

import { db } from "@/lib/firebase";
import type { Item, VoiceCommandOperation, VoiceCommandOutput } from "@/types/voice-command";

export async function addTransaction(voiceResult: VoiceCommandOutput | null) {
  if (!voiceResult) {
    throw new Error("Voice result is required to add a transaction.");
  }

  // Save transaction record
  await addDoc(collection(db, "transactions"), {
    ...voiceResult,
    createdAt: serverTimestamp(),
  });
}

export async function getItem(name: string) {
  const itemsQuery = query(collection(db, "items"), where("name", "==", name));
  const itemSnapshot = await getDocs(itemsQuery);

  const itemDoc = !itemSnapshot.empty ? itemSnapshot.docs[0] : null;
  const item = itemDoc?.data() as Item | null;

  return { itemDoc, item };
}

export async function addItem(item: Item) {
  try {
    await addDoc(collection(db, "items"), {
      name: item.name,
      quantity: item.quantity,
      price: item.price,
      createdAt: serverTimestamp(),
      lastUpdated: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error adding item:", error);
  }
}

export async function updateItem(newItem: Item, operation: VoiceCommandOperation) {
  const { itemDoc, item } = await getItem(newItem.name);

  // if there is no item found, return false
  if (!itemDoc || !item) return false;

  switch (operation) {
    case "add":
      await updateDoc(itemDoc.ref, {
        quantity: increment(newItem.quantity),
        price: newItem.price > 0 ? newItem.price : item.price,
        lastUpdated: serverTimestamp(),
      });
      break;
    case "subtract":
      const newQuantity = Math.max(0, item.quantity - newItem.quantity);
      await updateDoc(itemDoc.ref, {
        quantity: newQuantity,
        lastUpdated: serverTimestamp(),
      });
      break;
    default:
      throw new Error(`Unsupported operation: ${operation}`);
  }

  // If the item was updated successfully, return true
  return true;
}
