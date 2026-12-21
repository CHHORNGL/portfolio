import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};
const client = () => true;
const server = () => false;

// Use the static snapshot until React has attached to the prerendered HTML.
export function useHydrated() {
  return useSyncExternalStore(subscribe, client, server);
}
