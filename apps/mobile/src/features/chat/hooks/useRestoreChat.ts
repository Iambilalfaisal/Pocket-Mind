import { useEffect } from 'react';

import { useChatStore } from './useChatStore';

/** Brings back the conversation from the last launch when the chat screen first opens. */
export function useRestoreChat(): void {
  const restore = useChatStore((state) => state.restore);
  useEffect(() => {
    void restore();
  }, [restore]);
}
