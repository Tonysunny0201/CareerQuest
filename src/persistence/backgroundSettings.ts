const settingsKey = 'careerquest:display-settings';

export function loadAnimatedBackground(): boolean {
  try {
    const raw = window.localStorage.getItem(settingsKey);
    if (!raw) return true;
    const saved: unknown = JSON.parse(raw);
    if (typeof saved === 'object' && saved !== null && 'version' in saved && saved.version === 1
      && 'animatedBackground' in saved && typeof saved.animatedBackground === 'boolean') {
      return saved.animatedBackground;
    }
  } catch {
    // A cosmetic preference must never prevent the game from opening.
  }
  return true;
}

export function saveAnimatedBackground(animatedBackground: boolean): void {
  try {
    window.localStorage.setItem(settingsKey, JSON.stringify({ version: 1, animatedBackground }));
  } catch {
    // The setting still applies for this session if browser storage is unavailable.
  }
}
