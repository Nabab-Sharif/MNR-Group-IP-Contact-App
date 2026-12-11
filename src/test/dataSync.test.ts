import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  responses: {} as Record<string, { data: unknown[] | null; error: unknown | null }>,
  saveDataCache: vi.fn(),
  mergeById: vi.fn((_existing: unknown[], incoming: unknown[]) => ({ merged: incoming, changed: true })),
  dispatch: vi.fn(),
  state: { data: { offices: [{ id: 'cached-office' }], depts: [{ id: 'cached-dept' }], entries: [{ id: 'cached-entry' }] } },
}));

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    from: (table: string) => ({
      select: () => ({ order: () => Promise.resolve(mocks.responses[table]) }),
    }),
  },
}));

vi.mock('@/store', () => ({
  store: {
    dispatch: mocks.dispatch,
    getState: () => mocks.state,
  },
}));

vi.mock('@/store/dataSlice', () => ({
  setData: (payload: unknown) => ({ type: 'data/setData', payload }),
  setHydrated: (payload: unknown) => ({ type: 'data/setHydrated', payload }),
  setSyncing: (payload: unknown) => ({ type: 'data/setSyncing', payload }),
}));

vi.mock('@/lib/offlineDb', () => ({
  loadDataCache: vi.fn(),
  saveDataCache: mocks.saveDataCache,
  isOnline: () => true,
  mergeById: mocks.mergeById,
  patchDataCache: vi.fn(),
  subscribeDataCache: vi.fn(),
}));

import { syncFromNetwork } from '@/store/dataSync';

describe('syncFromNetwork', () => {
  beforeEach(() => {
    mocks.responses = {
      offices: { data: [], error: null },
      departments: { data: [], error: null },
      phone_entries: { data: [], error: null },
    };
    mocks.saveDataCache.mockClear();
    mocks.mergeById.mockClear();
    mocks.dispatch.mockClear();
  });

  it('keeps the existing directory cache when any background query fails', async () => {
    mocks.responses.offices = { data: null, error: new Error('temporary network failure') };

    await syncFromNetwork();

    expect(mocks.mergeById).not.toHaveBeenCalled();
    expect(mocks.saveDataCache).not.toHaveBeenCalled();
  });
});