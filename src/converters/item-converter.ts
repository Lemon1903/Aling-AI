import { type FirestoreDataConverter } from "firebase/firestore";

import type { Item } from "@/types/global";

export const itemConverter: FirestoreDataConverter<Item> = {
  toFirestore(item) {
    return item;
  },

  fromFirestore(snapshot, options): Item {
    const data = snapshot.data(options);
    return {
      id: snapshot.id,
      name: data.name,
      quantity: data.quantity,
      buyingPrice: data.buyingPrice,
      sellingPrice: data.sellingPrice,
      brand: data.brand,
      category: data.category,
      variant: data.variant,
      size: data.size,
      createdAt: data.createdAt?.toDate() || new Date(),
      lastUpdated: data.lastUpdated?.toDate() || new Date(),
    };
  },
};
