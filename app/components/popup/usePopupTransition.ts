"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const POPUP_EXIT_DURATION_MS = 220;

export function closePopupAfterTransition(onClose: () => void) {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  document
    .querySelectorAll<HTMLElement>("[data-popup-overlay]")
    .forEach((overlay) => overlay.setAttribute("data-popup-closing", "true"));

  window.setTimeout(
    onClose,
    prefersReducedMotion ? 0 : POPUP_EXIT_DURATION_MS,
  );
}

export function usePopupTransition(
  onClose: () => void,
  closeDisabled = false,
) {
  const [isClosing, setIsClosing] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const requestClose = useCallback(() => {
    if (closeDisabled || isClosing) return;

    setIsClosing(true);
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    timeoutRef.current = setTimeout(
      onClose,
      prefersReducedMotion ? 0 : POPUP_EXIT_DURATION_MS,
    );
  }, [closeDisabled, isClosing, onClose]);

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    [],
  );

  return { isClosing, requestClose };
}
