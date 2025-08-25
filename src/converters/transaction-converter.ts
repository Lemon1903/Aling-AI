import { type FirestoreDataConverter } from "firebase/firestore";

import type { Transaction } from "@/types/global";

export const transactionConverter: FirestoreDataConverter<Transaction> = {
  toFirestore(transaction) {
    return transaction;
  },

  fromFirestore(snapshot, options) {
    const data = snapshot.data(options);
    return {
      id: snapshot.id,
      operation: data.operation,
      items: data.items,
      transcribedText: data.transcribedText,
      createdAt: data.createdAt?.toDate() || new Date(),
      subTotal: data.subTotal,
      mode: data.mode,
    };
  },
};
