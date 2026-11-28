import { create } from 'zustand';

type DiagnosticsState = {
  /** Log lines the previous app session wrote before it ended (possibly in a crash). */
  previousSessionLog: string;
  setPreviousSessionLog: (text: string) => void;
};

export const useDiagnosticsStore = create<DiagnosticsState>()((set) => ({
  previousSessionLog: '',
  setPreviousSessionLog: (text) => set({ previousSessionLog: text }),
}));
