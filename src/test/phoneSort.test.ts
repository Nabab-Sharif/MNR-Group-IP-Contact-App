import { describe, expect, it } from 'vitest';
import { PhoneEntry } from '@/types/phone';
import { sortEmergencyEntries } from '@/lib/phoneSort';

const makeEntry = (
  id: string,
  departmentId: string,
  shift: string | null,
  extension = ''
): PhoneEntry => ({
  id,
  department_id: departmentId,
  name: id,
  extension,
  shift,
  created_at: '2026-01-01T00:00:00.000Z',
  created_by_code_id: null,
  designation: null,
  email: null,
  is_new: false,
  is_new_phone: false,
  location: null,
  new_ext_date: null,
  new_ext_from: null,
  new_ext_to: null,
  new_phone_date: null,
  new_phone_from: null,
  new_phone_to: null,
  phone: null,
  shift_from: null,
  shift_to: null,
  status: 'active',
  updated_at: '2026-01-01T00:00:00.000Z',
});

describe('sortEmergencyEntries', () => {
  it('uses the same department sequence for night and day entries', () => {
    const departments = [
      { id: 'dept-b', name: 'Bravo', sort_order: 2 },
      { id: 'dept-a', name: 'Alpha', sort_order: 1 },
    ];
    const entries = [
      makeEntry('day-b', 'dept-b', 'day'),
      makeEntry('night-a', 'dept-a', 'night'),
      makeEntry('day-a', 'dept-a', 'day'),
      makeEntry('night-b', 'dept-b', 'night'),
      makeEntry('extension', 'dept-b', null, '101'),
    ];

    expect(sortEmergencyEntries(entries, departments).map(entry => entry.id)).toEqual([
      'extension',
      'night-a',
      'night-b',
      'day-a',
      'day-b',
    ]);
  });
});
