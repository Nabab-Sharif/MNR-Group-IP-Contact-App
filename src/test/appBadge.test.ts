import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { updateAppBadge, clearAppBadge } from '@/lib/appBadge';

describe('appBadge', () => {
  const calls: { badge?: number; cleared: number } = { cleared: 0 };
  let original: Navigator;

  beforeEach(() => {
    calls.badge = undefined;
    calls.cleared = 0;
    original = navigator;
    Object.defineProperty(globalThis, 'navigator', {
      value: {
        setAppBadge: (count?: number) => {
          calls.badge = count;
        },
        clearAppBadge: () => {
          calls.cleared += 1;
        },
      },
      configurable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(globalThis, 'navigator', {
      value: original,
      configurable: true,
    });
  });

  it('sets the badge to the unread notification count', () => {
    updateAppBadge(7);
    expect(calls.badge).toBe(7);
    expect(calls.cleared).toBe(0);
  });

  it('removes the badge when every notification is read', () => {
    updateAppBadge(0);
    expect(calls.badge).toBeUndefined();
    expect(calls.cleared).toBe(1);
  });

  it('does nothing when the device does not support the badge API', () => {
    Object.defineProperty(globalThis, 'navigator', {
      value: {},
      configurable: true,
    });
    expect(() => updateAppBadge(3)).not.toThrow();
    expect(() => clearAppBadge()).not.toThrow();
  });
});
