export const en = {
  app: {
    name: 'PocketMind',
  },
  nav: {
    chat: 'Chat',
    models: 'Models',
    diagnostics: 'Diagnostics',
  },
  errors: {
    boundaryTitle: 'Something went wrong',
    boundaryBody: 'The app hit an unexpected problem. You can try again.',
    tryAgain: 'Try again',
    dismiss: 'OK',
    codeLabel: 'Error code',
    unexpected: 'Something unexpected happened. Please try again.',
  },
  models: {
    title: 'Models',
    intro: 'Download a model once, then use it with no internet.',
    keepAppOpen: 'Keep the app open while a model downloads.',
    download: 'Download',
    cancel: 'Cancel',
    delete: 'Delete',
    use: 'Use this model',
    inUse: 'In use',
    status: {
      notDownloaded: 'Not downloaded',
      downloading: 'Downloading',
      downloaded: 'Downloaded',
      loading: 'Loading…',
      ready: 'Ready',
    },
    downloadingPercent: (percent: number) => `Downloading ${percent}%`,
    licenseLabel: (license: string) => `License: ${license}`,
    a11y: {
      download: (name: string) => `Download ${name}`,
      cancel: (name: string) => `Cancel download of ${name}`,
      delete: (name: string) => `Delete ${name}`,
      use: (name: string) => `Use ${name}`,
      progress: (name: string) => `Download progress of ${name}`,
    },
  },
} as const;
