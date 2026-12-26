import { useEffect, useRef, useState } from "react";

export const useDebounce = <P>(
  callback: (params: P) => any,
  debounceDelayMs: number,
): ((params: P) => void) => {
  const currentTimeoutId = useRef<number>(null);

  const withDebounce = (p: P) => {
    if (currentTimeoutId.current) clearTimeout(currentTimeoutId.current);
    currentTimeoutId.current = setTimeout(() => callback(p), debounceDelayMs);
  };

  return withDebounce;
};

export const useDebouncedValue = <T>(value: T, debounceDelayMs: number) => {
  const currentTimeoutId = useRef<number>(null);
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    if (currentTimeoutId.current) clearTimeout(currentTimeoutId.current);
    currentTimeoutId.current = setTimeout(
      () => setDebouncedValue(value),
      debounceDelayMs,
    );
  }, [value, debounceDelayMs]);

  return debouncedValue;
};
