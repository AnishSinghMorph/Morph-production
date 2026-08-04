import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

/** True only after the component has mounted on the client (safe for portals). */
export function useMounted() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}
