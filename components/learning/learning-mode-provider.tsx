"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  DEFAULT_LEARNING_MODE,
  LEARNING_MODE_STORAGE_KEY,
  isLearningMode,
  readStoredLearningMode,
  writeStoredLearningMode,
  type LearningMode,
} from "@/lib/learning-mode";

export interface LearningModeContextValue {
  mode: LearningMode;
  mounted: boolean;
  setMode: (mode: LearningMode) => void;
}

const LearningModeContext = createContext<LearningModeContextValue | null>(null);

const noopSubscribe = () => () => {};
const getClientMounted = () => true;
const getServerMounted = () => false;

export function LearningModeProvider({ children }: { children: ReactNode }) {
  const mounted = useSyncExternalStore(
    noopSubscribe,
    getClientMounted,
    getServerMounted,
  );
  const [mode, setModeState] = useState<LearningMode>(() =>
    readStoredLearningMode(),
  );

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== LEARNING_MODE_STORAGE_KEY) {
        return;
      }
      setModeState(
        isLearningMode(event.newValue) ? event.newValue : DEFAULT_LEARNING_MODE,
      );
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const setMode = useCallback((next: LearningMode) => {
    setModeState(next);
    writeStoredLearningMode(next);
  }, []);

  const value = useMemo<LearningModeContextValue>(
    () => ({
      mode: mounted ? mode : DEFAULT_LEARNING_MODE,
      mounted,
      setMode,
    }),
    [mode, mounted, setMode],
  );

  return (
    <LearningModeContext.Provider value={value}>
      {children}
    </LearningModeContext.Provider>
  );
}

export function useLearningMode(): LearningModeContextValue {
  const ctx = useContext(LearningModeContext);
  if (!ctx) {
    throw new Error("useLearningMode must be used within a LearningModeProvider");
  }
  return ctx;
}
