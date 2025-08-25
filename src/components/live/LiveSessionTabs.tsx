import { Package, ShoppingBag, Users } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TemporaryTransactions } from "@/components/live";
import { SessionProductsList } from "./SessionProductsList";
import { LiveSessionOverview } from "./LiveSessionOverview";
import { useToast } from "@/hooks/use-toast";
import { useLiveSession } from "@/hooks/useLiveSession";
import { useEffect } from "react";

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
 * - Two main tabs: Transactions and Session Products (always visible)
 * - Third tab: Live Session Overview (only visible when session is active)
 * - Auto-switching: When session ends, automatically switches from overview to products
 * - Always maintains a valid active tab state
 * - Real-time count badges on tabs
 * - Toast notifications when switching tabs
 * - Controlled tab state to prevent data loss
 * - Responsive design with theme support
 * - Dynamic grid layout (2-column when inactive, 3-column when active session)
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
  const { isSessionActive } = useLiveSession();

  /**
   * Auto-switch tab logic when session state changes
   * Ensures there's always an active tab and switches away from "overview"
   * when session becomes inactive
   */
  useEffect(() => {
    // If session is not active and user is on overview tab, switch to products
    if (!isSessionActive && activeTab === "overview") {
      setActiveTab("products");
      // toast({
      //   title: "Switched to Products",
      //   description: "Live overview is only available during active sessions",
      //   duration: 2000,
      // });
    }
  }, [isSessionActive, activeTab, setActiveTab, toast]);

  /**
   * Handle tab change with toast notification
   * @param {string} value - The new tab value
   */
  const handleTabChange = (value: string) => {
    setActiveTab(value);

    // Show contextual toast notification
    // if (value === "transactions") {
    //   toast({
    //     title: "Switched to Transactions",
    //     description: `Viewing ${tempTransactionsCount} pending transactions`,
    //     duration: 1500,
    //   });
    // } else if (value === "products") {
    //   toast({
    //     title: "Switched to Products",
    //     description: `Managing ${sessionProducts.length} session products`,
    //     duration: 1500,
    //   });
    // } else if (value === "overview") {
    //   toast({
    //     title: "Switched to Overview",
    //     description: "Viewing live session statistics",
    //     duration: 1500,
    //   });
    // }
  };

  /**
   * Get valid active tab value
   * Ensures the active tab is always valid based on current session state
   */
  const getValidActiveTab = () => {
    const validTabs = ["transactions", "products"];
    if (isSessionActive) {
      validTabs.push("overview");
    }

    // If current active tab is not valid, default to "products"
    return validTabs.includes(activeTab) ? activeTab : "products";
  };

  return (
    <div className="min-h-[400px] flex-1">
      <Tabs
        value={getValidActiveTab()}
        onValueChange={handleTabChange}
        className="flex h-full w-full flex-col"
      >
        {/* Tab Navigation Header */}
        <TabsList
          className={`mb-2 grid h-12 w-full flex-shrink-0 bg-gray-100/80 backdrop-blur-sm dark:bg-slate-800/80 ${isSessionActive ? "grid-cols-3" : "grid-cols-2"}`}
        >
          {/* Live Session Overview Tab - Only show when session is active */}
          {isSessionActive && (
            <TabsTrigger
              value="overview"
              className="flex items-center gap-2 text-sm font-medium transition-all duration-200 data-[state=active]:bg-white data-[state=active]:text-orange-600 data-[state=active]:shadow-sm dark:data-[state=active]:bg-slate-700 dark:data-[state=active]:text-orange-400"
            >
              <Users className="h-4 w-4" />
              <span>Live Overview</span>
            </TabsTrigger>
          )}

          {/* Session Products Tab */}
          <TabsTrigger
            value="products"
            className="flex items-center gap-2 text-sm font-medium transition-all duration-200 data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm dark:data-[state=active]:bg-slate-700 dark:data-[state=active]:text-blue-400"
          >
            <Package className="h-4 w-4" />
            <span>Session Products ({sessionProducts.length})</span>
          </TabsTrigger>

          {/* Transactions Tab */}
          <TabsTrigger
            value="transactions"
            className="flex items-center gap-2 text-sm font-medium transition-all duration-200 data-[state=active]:bg-white data-[state=active]:text-purple-600 data-[state=active]:shadow-sm dark:data-[state=active]:bg-slate-700 dark:data-[state=active]:text-purple-400"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Transactions ({tempTransactionsCount})</span>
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

        {/* Live Session Overview Tab Content - Only available when session is active */}
        {isSessionActive && (
          <TabsContent value="overview" className="mt-0 flex flex-1 flex-col space-y-0">
            <div className="flex-1">
              <LiveSessionOverview />
            </div>
          </TabsContent>
        )}
      </Tabs>
    </div>
  );
}
