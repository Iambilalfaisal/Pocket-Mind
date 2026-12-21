import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useChatStore } from './useChatStore';

/** iOS sends a memory warning before it kills the app: end the reply now to free memory. */
export function useStopOnMemoryWarning(): void {
  const reportLowMemory = useChatStore((state) => state.reportLowMemory);
  useEffect(() => {
    const subscription = AppState.addEventListener('memoryWarning', () => void reportLowMemory());
    return () => subscription.remove();
  }, [reportLowMemory]);
}
