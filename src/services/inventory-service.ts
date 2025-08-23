import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";

import { itemConverter } from "@/converters/item-converter";
import { transactionConverter } from "@/converters/transaction-converter";
import { db } from "@/lib/firebase";
import type { ItemInput, TransactionInput } from "@/types/global";

export async function addTransaction(transaction: TransactionInput, id?: string) {
  if (id) {
    await setDoc(doc(db, "transactions", id).withConverter(transactionConverter), {
      ...transaction,
      createdAt: serverTimestamp(),
    });
    return;
  }

  // Save transaction record
  await addDoc(collection(db, "transactions").withConverter(transactionConverter), {
    ...transaction,
    createdAt: serverTimestamp(),
  });
}

export async function getItemById(id: string) {
  const itemDoc = await getDoc(doc(db, "items", id).withConverter(itemConverter));

  if (!itemDoc.exists()) {
    return null;
  }

  return itemDoc.data();
}

export async function getItemByName(name: string) {
  const itemsQuery = query(
    collection(db, "items").withConverter(itemConverter),
    where("name", "==", name),
  );
  const itemSnapshot = await getDocs(itemsQuery);

  if (itemSnapshot.empty) {
    return null;
  }

  return itemSnapshot.docs[0].data();
}

export async function addItem(itemInput: ItemInput) {
  const createdRef = await addDoc(collection(db, "items").withConverter(itemConverter), {
    ...itemInput,
    createdAt: serverTimestamp(),
    lastUpdated: serverTimestamp(),
  });
  return createdRef.id;
}

export async function updateItem(id: string, newItem: Partial<ItemInput>) {
  const itemDocRef = doc(db, "items", id).withConverter(itemConverter);
  await updateDoc(itemDocRef, {
    ...newItem,
    lastUpdated: serverTimestamp(),
  });
}
