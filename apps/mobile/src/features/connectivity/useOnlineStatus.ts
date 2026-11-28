import { useNetworkState } from 'expo-network';

export type OnlineStatus = 'online' | 'offline' | 'unknown';

/** The only file that imports expo-network. */
export function useOnlineStatus(): OnlineStatus {
  const { isConnected, isInternetReachable } = useNetworkState();
  const reachable = isInternetReachable ?? isConnected;
  if (reachable === undefined) return 'unknown';
  return reachable ? 'online' : 'offline';
}
