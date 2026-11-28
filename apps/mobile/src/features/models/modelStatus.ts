import type { ModelStatus, ModelsState } from './models.types';

type StatusInput = Pick<ModelsState, 'downloaded' | 'downloadingId' | 'loadingId' | 'loadedId'>;

export function getModelStatus(modelId: string, state: StatusInput): ModelStatus {
  if (state.loadedId === modelId) return 'ready';
  if (state.loadingId === modelId) return 'loading';
  if (state.downloadingId === modelId) return 'downloading';
  return state.downloaded[modelId] ? 'downloaded' : 'notDownloaded';
}
