import { useEffect, useLayoutEffect, useRef } from 'react';

export function useAutoSave<T>(
  value: T,
  onSave: (data: T) => Promise<void>,
  saveToken: number,
  onSavingChange: (saving: boolean) => void,
  delay = 1500,
): void {
  const isFirst = useRef(true);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latestValue = useRef(value);
  const latestOnSave = useRef(onSave);
  const latestOnSavingChange = useRef(onSavingChange);

  // Sync refs after every render without triggering re-renders
  useLayoutEffect(() => {
    latestValue.current = value;
    latestOnSave.current = onSave;
    latestOnSavingChange.current = onSavingChange;
  });

  // Debounced auto-save on value change — skip initial mount
  useEffect(() => {
    if (isFirst.current) { isFirst.current = false; return; }
    clearTimeout(timer.current);
    const captured = value;
    timer.current = setTimeout(async () => {
      latestOnSavingChange.current(true);
      try { await latestOnSave.current(captured); }
      finally { latestOnSavingChange.current(false); }
    }, delay);
    return () => clearTimeout(timer.current);
  }, [value, delay]);

  // Immediate save when Save All button increments saveToken
  useEffect(() => {
    if (saveToken === 0) return;
    clearTimeout(timer.current);
    latestOnSavingChange.current(true);
    latestOnSave.current(latestValue.current)
      .finally(() => latestOnSavingChange.current(false));
  }, [saveToken]);
}
