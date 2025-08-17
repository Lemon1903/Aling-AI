import { orderBy } from "firebase/firestore";

import VoiceRecorder from "@/components/home/VoiceRecorder";
import { itemConverter } from "@/converters/item-converter";
import { transactionConverter } from "@/converters/transaction-converter";
import useRealtimeData from "@/hooks/useRealtimeData";

import type { Item, Transaction } from "@/types/global";
import LeftColumnCard from "@/components/home/LeftColumnCard";
import RightColumnCard from "@/components/home/RightColumnCard";
import AdditionalFeaturesCard from "@/components/home/AdditionalFeaturesCard";

function Main() {
  const {
    data: transactions,
    isLoading,
    error,
  } = useRealtimeData<Transaction>({
    collectionName: "transactions",
    converter: transactionConverter,
    queryConstraints: [orderBy("createdAt", "desc")],
  });

  const { data: items } = useRealtimeData<Item>({
    collectionName: "items",
    converter: itemConverter,
  });

  const minedItems = items?.filter((item) => item.quantity < 6 && item.quantity > 0) || [];
  return (
    <div className="w-full grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-1 lg:grid-cols-3 lg:min-h-[600px] lg:items-stretch lg:gap-6 xl:gap-8">
      {/* 1. Voice Recorder - First on mobile, center column on desktop */}
      <div className="order-1 flex flex-col items-center justify-center gap-3 sm:gap-4 lg:order-2">
        <VoiceRecorder />
      </div>

      {/* 2. Additional Features - Second on mobile/tablet, combined with activities on desktop */}
      <div className="order-2 lg:order-3 lg:space-y-3 sm:space-y-4">
        <div className="lg:hidden">
          <AdditionalFeaturesCard />
        </div>
        <div className="hidden lg:block">
          <div className="space-y-3 sm:space-y-4">
            <RightColumnCard
              transactions={transactions || []}
              isLoading={isLoading}
              error={error}
            />
            <AdditionalFeaturesCard />
          </div>
        </div>
      </div>

      {/* 3. Left Column (Ngayong Araw + Low Stock) - Third on mobile, first column on desktop */}
      <div className="order-3 lg:order-1 lg:h-full">
        <LeftColumnCard
          transactions={transactions || []}
          lowStockItems={minedItems}
        />
      </div>

      {/* 4. Recent Activities - Fourth on mobile, hidden on desktop (shown in right column) */}
      <div className="order-4 lg:hidden">
        <RightColumnCard
          transactions={transactions || []}
          isLoading={isLoading}
          error={error}
        />
      </div>
    </div>
  );
}

export default Main;
