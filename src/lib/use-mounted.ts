import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Returns true only after the component has mounted on the client.
 * Uses useSyncExternalStore (server snapshot = false, client snapshot = true)
 * instead of the classic effect+setState trick, which the React Compiler's
 * purity rules flag.
 */
export function useMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
