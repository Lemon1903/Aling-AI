import { Package, ShoppingBag } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TemporaryTransactions } from "@/components/live";
import { SessionProductsList } from "./SessionProductsList";
import { useToast } from "@/hooks/use-toast";

/**
 * Interface for individual inventory items
 */
interface InventoryItem {
  id?: string;
  name: string;
  sellingPrice: number;
  quantity: number;
  category?: string;
}

/**
 * Props interface for LiveSessionTabs component
 */
interface LiveSessionTabsProps {
  /** Currently active tab value */
  activeTab: string;
  /** Function to change active tab */
  setActiveTab: (tab: string) => void;
  /** Array of product IDs selected for the session */
  sessionProducts: string[];
  /** Array of all available inventory items */
  items: InventoryItem[];
  /** Current theme mode (light/dark) */
  theme: string;
  /** Whether the item selector is visible */
  showItemSelector: boolean;
  /** Function to toggle item selector visibility */
  setShowItemSelector: (show: boolean) => void;
  /** Function to add a product to the session */
  handleAddProduct: (id: string) => void;
  /** Function to remove a product from the session */
  handleRemoveProduct: (id: string) => void;
  /** Number of temporary transactions */
  tempTransactionsCount: number;
}

/**
 * LiveSessionTabs Component
 *
 * Provides a tabbed interface for managing live session data.
 * Features:
 * - Two main tabs: Transactions and Session Products
 * - Real-time count badges on tabs
 * - Toast notifications when switching tabs
 * - Controlled tab state to prevent data loss
 * - Responsive design with theme support
 */
export function LiveSessionTabs({
  activeTab,
  setActiveTab,
  sessionProducts,
  items,
  theme,
  showItemSelector,
  setShowItemSelector,
  handleAddProduct,
  handleRemoveProduct,
  tempTransactionsCount,
}: LiveSessionTabsProps) {
  const { toast } = useToast();

  /**
   * Handle tab change with toast notification
   * @param {string} value - The new tab value
   */
  const handleTabChange = (value: string) => {
    setActiveTab(value);

    // Show contextual toast notification
    if (value === "transactions") {
      toast({
        title: "Switched to Transactions",
        description: `Viewing ${tempTransactionsCount} pending transactions`,
        duration: 1500,
      });
    } else if (value === "products") {
      toast({
        title: "Switched to Products",
        description: `Managing ${sessionProducts.length} session products`,
        duration: 1500,
      });
    }
  };

  return (
    <div className="min-h-[400px] flex-1">
      <Tabs
        value={activeTab}
        onValueChange={handleTabChange}
        className="flex h-full w-full flex-col"
      >
        {/* Tab Navigation Header */}
        <TabsList className="mb-6 grid h-12 w-full flex-shrink-0 grid-cols-2 bg-gray-100/80 backdrop-blur-sm dark:bg-slate-800/80">
          {/* Transactions Tab */}
          <TabsTrigger
            value="transactions"
            className="flex items-center gap-2 text-sm font-medium transition-all duration-200 data-[state=active]:bg-white data-[state=active]:text-purple-600 data-[state=active]:shadow-sm dark:data-[state=active]:bg-slate-700 dark:data-[state=active]:text-purple-400"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Transactions ({tempTransactionsCount})</span>
          </TabsTrigger>

          {/* Session Products Tab */}
          <TabsTrigger
            value="products"
            className="flex items-center gap-2 text-sm font-medium transition-all duration-200 data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm dark:data-[state=active]:bg-slate-700 dark:data-[state=active]:text-blue-400"
          >
            <Package className="h-4 w-4" />
            <span>Session Products ({sessionProducts.length})</span>
          </TabsTrigger>
        </TabsList>

        {/* Transactions Tab Content */}
        <TabsContent value="transactions" className="mt-0 flex flex-1 flex-col space-y-0">
          <div className="flex-1">
            <TemporaryTransactions />
          </div>
        </TabsContent>

        {/* Session Products Tab Content */}
        <TabsContent value="products" className="mt-0 flex flex-1 flex-col space-y-0">
          <div className="flex-1">
            <SessionProductsList
              sessionProducts={sessionProducts}
              items={items}
              theme={theme}
              showItemSelector={showItemSelector}
              setShowItemSelector={setShowItemSelector}
              handleAddProduct={handleAddProduct}
              handleRemoveProduct={handleRemoveProduct}
            />
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
