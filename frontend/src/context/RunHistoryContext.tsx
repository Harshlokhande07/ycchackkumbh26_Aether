import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

export interface ActivityEntry {
  id: string;
  module: 'genomics' | 'crispr' | 'population' | 'rewilding';
  summary: string;
  executionTimeMs: number;
  demo: boolean;
  timestamp: string;
}

interface RunStats {
  sequencesAnalyzed: number | null;
  guidesEvaluated: number | null;
  simulationStatus: string | null;
  habitatSummary: string | null;
}

interface RunHistoryContextValue {
  stats: RunStats;
  activities: ActivityEntry[];
  recordRun: (
    entry: Omit<ActivityEntry, 'id' | 'timestamp'>,
    statPatch: Partial<RunStats>
  ) => void;
}

const RunHistoryContext = createContext<RunHistoryContextValue | null>(null);

export function RunHistoryProvider({ children }: { children: ReactNode }) {
  const [stats, setStats] = useState<RunStats>({
    sequencesAnalyzed: null,
    guidesEvaluated: null,
    simulationStatus: null,
    habitatSummary: null,
  });
  const [activities, setActivities] = useState<ActivityEntry[]>([]);

  const recordRun = useCallback(
    (entry: Omit<ActivityEntry, 'id' | 'timestamp'>, statPatch: Partial<RunStats>) => {
      setStats((prev) => ({ ...prev, ...statPatch }));
      setActivities((prev) => [
        {
          ...entry,
          id: `${entry.module}-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString(),
        },
        ...prev.slice(0, 9),
      ]);
    },
    []
  );

  return (
    <RunHistoryContext.Provider value={{ stats, activities, recordRun }}>
      {children}
    </RunHistoryContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useRunHistory(): RunHistoryContextValue {
  const ctx = useContext(RunHistoryContext);
  if (!ctx) {
    return {
      stats: {
        sequencesAnalyzed: null,
        guidesEvaluated: null,
        simulationStatus: null,
        habitatSummary: null,
      },
      activities: [],
      recordRun: () => {},
    };
  }
  return ctx;
}
