export type DeviceInfo = {
  appVersion: string;
  buildType: 'development' | 'release';
  os: string;
  selectedModel: string | null;
  /** llama.rn package and llama.cpp build the app was compiled with. */
  runtime: string;
};
