import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useChatStore } from './useChatStore';

/** iOS suspends the app in the background; stop the model first instead of being killed mid-reply. */
export function useStopOnBackground(): void {
  const stop = useChatStore((state) => state.stop);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next !== 'active') void stop();
    });
    return () => subscription.remove();
  }, [stop]);
}
