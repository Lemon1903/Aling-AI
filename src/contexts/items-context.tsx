import type { FirebaseError } from "firebase/app";
import React, { createContext, type ReactNode } from "react";

import { itemConverter } from "@/converters/item-converter";
import useRealtimeData from "@/hooks/useRealtimeData";
import type { Item } from "@/types/global";

interface State {
  items?: Item[];
  isLoading: boolean;
  error: FirebaseError | null;
}

const ItemContext = createContext<State | null>(null);

function ItemProvider({ children }: { children: ReactNode }) {
  const { data, isLoading, error } = useRealtimeData<Item>({
    collectionName: "items",
    converter: itemConverter,
  });

  return (
    <ItemContext.Provider
      value={{
        items: data,
        isLoading,
        error,
      }}
    >
      {children}
    </ItemContext.Provider>
  );
}

export function useItems() {
  const context = React.useContext(ItemContext);
  if (!context) {
    throw new Error("useItems must be used within an ItemProvider");
  }
  return context;
}

export default ItemProvider;
