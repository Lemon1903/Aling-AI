import { collection, FirestoreError, onSnapshot, query, QueryConstraint } from "firebase/firestore";
import { useEffect, useState } from "react";

import { db } from "@/lib/firebase";

interface RealtimeDataProps {
  collectionName: string;
  queryConstraints?: QueryConstraint[];
}

function useRealtimeData<T>({ collectionName, queryConstraints }: RealtimeDataProps) {
  const [data, setData] = useState<T[]>();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    const q = query(collection(db, collectionName), ...(queryConstraints || []));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setIsLoading(false);
        setData(
          snapshot.docs.map(
            (doc) =>
              ({
                ...doc.data(),
                id: doc.id,
              }) as T,
          ),
        );
      },
      (error) => {
        setIsLoading(false);
        setError(error);
        setData([]);
      },
    );
    return () => unsubscribe();
  }, [collectionName, queryConstraints]);

  return { data, isLoading, error };
}

export default useRealtimeData;
