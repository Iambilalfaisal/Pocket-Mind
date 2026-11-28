import Constants from 'expo-constants';
import { useCallback, useState } from 'react';
import { Platform, Share } from 'react-native';

import type { AppError } from '@/core/errors';
import { llamaRnRuntimeInfo } from '@/core/llm';
import { logBuffer } from '@/core/logging';
import type { LogEntry } from '@/core/logging';
import { useModelsStore } from '@/features/models';
import { strings } from '@/i18n';

import { shareFailedError } from '../diagnostics.errors';
import { useDiagnosticsStore } from '../diagnostics.store';
import type { DeviceInfo } from '../diagnostics.types';
import { formatReport } from '../diagnosticsReport';

const readDeviceInfo = (selectedModel: string | null): DeviceInfo => ({
  appVersion: Constants.expoConfig?.version ?? 'unknown',
  buildType: __DEV__ ? 'development' : 'release',
  os: `${Platform.OS} ${Platform.Version}`,
  selectedModel,
  runtime: llamaRnRuntimeInfo,
});

export function useDiagnostics() {
  const selectedModel = useModelsStore((state) => state.loadedId);
  const previousSessionLog = useDiagnosticsStore((state) => state.previousSessionLog);
  const [entries, setEntries] = useState<readonly LogEntry[]>(() => logBuffer.entries());
  const [error, setError] = useState<AppError | null>(null);

  const refresh = useCallback(() => setEntries(logBuffer.entries()), []);

  const clear = useCallback(() => {
    logBuffer.clear();
    setEntries(logBuffer.entries());
  }, []);

  const share = useCallback(async () => {
    setError(null);
    try {
      await Share.share({
        title: strings.diagnostics.shareTitle,
        message: formatReport(
          readDeviceInfo(selectedModel),
          logBuffer.entries(),
          previousSessionLog,
        ),
      });
    } catch (shareError) {
      setError(shareFailedError(shareError));
    }
  }, [selectedModel, previousSessionLog]);

  return {
    info: readDeviceInfo(selectedModel),
    entries,
    previousSessionLog,
    error,
    refresh,
    clear,
    share,
    dismissError: () => setError(null),
  };
}
