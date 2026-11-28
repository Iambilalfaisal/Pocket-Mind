import { useEffect } from 'react';

import { useModelsStore } from './useModelsStore';

/** Call once from the root layout: cleans up stale downloads and checks which models exist. */
export function useModelsBootstrap(): void {
  const initialize = useModelsStore((state) => state.initialize);
  useEffect(() => {
    void initialize();
  }, [initialize]);
}
