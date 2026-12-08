import { useSyncExternalStore } from 'react';

const motionQuery = '(prefers-reduced-motion: reduce)';

function subscribeMotion(onChange: () => void) {
  const query = window.matchMedia?.(motionQuery);
  query?.addEventListener('change', onChange);
  return () => query?.removeEventListener('change', onChange);
}

function subscribeVisibility(onChange: () => void) {
  document.addEventListener('visibilitychange', onChange);
  return () => document.removeEventListener('visibilitychange', onChange);
}

// Missing browser APIs and server rendering both default to a still scene.
const getReducedMotion = () => window.matchMedia?.(motionQuery).matches ?? true;
const getHidden = () => document.visibilityState !== 'visible';
const getServerSnapshot = () => true;

export function useBackgroundMotion(enabled: boolean) {
  const reduced = useSyncExternalStore(subscribeMotion, getReducedMotion, getServerSnapshot);
  const hidden = useSyncExternalStore(subscribeVisibility, getHidden, getServerSnapshot);
  return { isStatic: !enabled || reduced, isPaused: hidden };
}
