import { useEffect } from "react";

export enum Key {
  ArrowDown = "ArrowDown",
  ArrowLeft = "ArrowLeft",
  ArrowRight = "ArrowRight",
  ArrowUp = "ArrowUp",
  Enter = "Enter",
  Escape = "Escape",
  Backspace = "Backspace",
}

/**
 * Register handler to be executed whenever key is pressed. The bool return in handler signals "stop propagation".
 */
export const useKeyEvent = (key: Key, handler: () => boolean) => {
  useEffect(() => {
    const dispatch = (e: KeyboardEvent) => {
      if (e.key != key) return;

      if (handler()) e.stopPropagation();
    };
    document.addEventListener("keydown", dispatch, true);

    return () => {
      document.removeEventListener("keydown", dispatch, true);
    };
  }, [key, handler]);
};
