/**
 * Live Session Hook
 *
 * Custom hook for accessing live session context throughout the application.
 * This file provides a clean interface for consuming the LiveSessionContext.
 */

import { useContext } from "react";
import { LiveSessionContext } from "./live-session-context";
import type { LiveSessionContextValue } from "./live-session-context";

/**
 * Custom Hook: useLiveSession
 *
 * Provides access to the live session context throughout the application.
 * This hook must be used within a LiveSessionProvider component to access
 * session state and management functions.
 *
 * @returns {LiveSessionContextValue} The complete session context value
 * @throws {Error} If used outside of LiveSessionProvider
 *
 * Features:
 * - Session state access (current session, active status)
 * - Session management (start, end, update)
 * - Real-time updates (viewers, transactions)
 * - Local-first architecture with Firebase deferral
 * - Automatic metric calculations
 *
 * Usage:
 * ```typescript
 * const {
 *   session,           // Current session data
 *   isActive,          // Session active status
 *   startSession,      // Start new session
 *   endSession,        // End and save session
 *   updateViewers,     // Update viewer count
 *   addTransaction,    // Add new transaction
 *   isLoading,         // Loading state
 *   error              // Error state
 * } = useLiveSession();
 * ```
 *
 * Example Implementation:
 * ```typescript
 * const LiveSessionComponent = () => {
 *   const { session, isActive, startSession, endSession } = useLiveSession();
 *
 *   const handleStartSession = async () => {
 *     await startSession('Live Sale Session');
 *   };
 *
 *   const handleEndSession = async () => {
 *     await endSession();
 *   };
 *
 *   return (
 *     <div>
 *       <h1>Live Session: {session?.name}</h1>
 *       <p>Status: {isActive ? 'Active' : 'Inactive'}</p>
 *       <p>Viewers: {session?.viewers || 0}</p>
 *       <p>Revenue: ${session?.totalRevenue || 0}</p>
 *       {!isActive ? (
 *         <button onClick={handleStartSession}>Start Session</button>
 *       ) : (
 *         <button onClick={handleEndSession}>End Session</button>
 *       )}
 *     </div>
 *   );
 * };
 * ```
 */
export const useLiveSession = (): LiveSessionContextValue => {
  const context = useContext(LiveSessionContext);

  /**
   * Context Validation
   *
   * Ensures the hook is used within the proper provider component.
   * This prevents runtime errors and ensures proper initialization.
   * The LiveSessionProvider must wrap any component that uses this hook.
   */
  if (context === undefined || context === null) {
    throw new Error(
      "useLiveSession must be used within a LiveSessionProvider. " +
        "Please wrap your component tree with <LiveSessionProvider>.",
    );
  }

  return context;
};
