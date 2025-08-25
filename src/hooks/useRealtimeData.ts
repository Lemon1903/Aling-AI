import type { FirestoreDataConverter } from "firebase/firestore";
import { collection, FirestoreError, onSnapshot, query, QueryConstraint } from "firebase/firestore";
import { useEffect, useState } from "react";

import { db } from "@/lib/firebase";

interface RealtimeDataProps<T> {
  collectionName: string;
  queryConstraints?: QueryConstraint[];
  converter: FirestoreDataConverter<T>;
}

function useRealtimeData<T>({ collectionName, queryConstraints, converter }: RealtimeDataProps<T>) {
  const [data, setData] = useState<T[]>();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    const q = query(
      collection(db, collectionName).withConverter(converter),
      ...(queryConstraints || []),
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        console.log("Received snapshot for", collectionName);
        setIsLoading(false);
        setData(snapshot.docs.map((doc) => doc.data()));
      },
      (error) => {
        console.error("Error fetching snapshot for", collectionName, error);
        setIsLoading(false);
        setError(error);
        setData([]);
      },
    );
    return () => {
      console.log("Cleaning up listener for:", collectionName);
      unsubscribe();
    };
  }, []);

  return { data, isLoading, error };
}

export default useRealtimeData;
