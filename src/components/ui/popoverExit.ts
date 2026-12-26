import { useCallback, useEffect, useState } from "react";

const EXIT_FALLBACK_MS = 350;

/** Keeps a menu rendered after it closes, so its closing animation can play. */
export function usePopoverExit(isOpen: boolean) {
  const [isPresent, setIsPresent] = useState(isOpen);
  if (isOpen && !isPresent) setIsPresent(true);

  const isClosing = isPresent && !isOpen;

  // In case the animation never runs, e.g. the menu is hidden by a breakpoint.
  useEffect(() => {
    if (!isClosing) return;
    const timer = setTimeout(() => setIsPresent(false), EXIT_FALLBACK_MS);
    return () => clearTimeout(timer);
  }, [isClosing]);

  /** Put on the element whose closing animation is the longest. */
  const onAnimationEnd = useCallback(
    (event: React.AnimationEvent) => {
      if (isClosing && event.target === event.currentTarget) setIsPresent(false);
    },
    [isClosing]
  );

  return { isPresent, isClosing, onAnimationEnd };
}

/**
 * Menus close when the finger touches down, but the click arrives when it lifts. Without this,
 * that click would land on whatever is behind the closing menu.
 */
export function swallowNextClick() {
  const swallow = (event: MouseEvent) => {
    stop();
    // 0: pressed with the keyboard, not the click we are waiting for.
    if (event.detail === 0) return;
    event.preventDefault();
    event.stopPropagation();
  };
  const stop = () => {
    window.removeEventListener("click", swallow, true);
    window.removeEventListener("pointerdown", stop, true);
  };
  window.addEventListener("click", swallow, true);
  // A new touch is a new intention. Deferred, because this runs inside the closing pointerdown.
  setTimeout(() => window.addEventListener("pointerdown", stop, { capture: true, once: true }), 0);
}
