// App icon badge (PWA Badging API) — shows the unread notification count on the app icon.
// Silently no-ops on browsers/devices that don't support it.

type BadgingNavigator = Navigator & {
  setAppBadge?: (count?: number) => Promise<void>;
  clearAppBadge?: () => Promise<void>;
};

export function updateAppBadge(count: number): void {
  try {
    const nav = navigator as BadgingNavigator;
    if (count > 0) {
      nav.setAppBadge?.(Math.min(count, 999));
    } else {
      nav.clearAppBadge?.();
    }
  } catch {
    // Feature not supported — ignore.
  }
}

export function clearAppBadge(): void {
  try {
    (navigator as BadgingNavigator).clearAppBadge?.();
  } catch {
    // Feature not supported — ignore.
  }
}
