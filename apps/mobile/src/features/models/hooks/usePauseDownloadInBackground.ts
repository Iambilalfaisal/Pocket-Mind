import { useEffect } from 'react';
import { AppState } from 'react-native';

import { modelStorage } from '@/core/storage';

/**
 * iOS suspends a foreground download when the screen locks. Pause it first so it keeps its
 * progress, and continue when the app is active again. Call once from the root layout.
 */
export function usePauseDownloadInBackground(): void {
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next === 'active') modelStorage.resumeDownload();
      else void modelStorage.pauseDownload();
    });
    return () => subscription.remove();
  }, []);
}
