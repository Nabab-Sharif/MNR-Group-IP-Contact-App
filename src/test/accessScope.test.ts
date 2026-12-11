import { describe, expect, it } from 'vitest';
import { getAccessScope } from '@/lib/accessScope';

const depts = [
  { id: 'd1', office_id: 'o1' },
  { id: 'd2', office_id: 'o1' },
  { id: 'd3', office_id: 'o2' },
  { id: 'd4', office_id: 'o3' },
];

const code = (over: Partial<Parameters<typeof getAccessScope>[0]> = {}) => ({
  id: 'c1', code: '1', label: null, role: 'sub_admin' as const, is_active: true,
  created_at: '', last_active: null, office_id: null, department_id: null,
  can_copy_email: false, can_send_email: false, can_print_ext: false,
  can_print_phone: false, can_copy_phone: false, can_view_location: false,
  ...over,
});

describe('getAccessScope multi-unit selection', () => {
  it('gives full access when nothing is selected', () => {
    const s = getAccessScope(code(), depts);
    expect(s.officeInScope('o1')).toBe(true);
    expect(s.deptInScope('d3')).toBe(true);
    expect(s.entryInScope({ department_id: 'd4' })).toBe(true);
  });

  it('gives full access to admin role regardless of selection', () => {
    const s = getAccessScope(code({ role: 'admin', office_ids: ['o1'] }), depts);
    expect(s.deptInScope('d4')).toBe(true);
  });

  it('selected offices bring all their departments (union)', () => {
    const s = getAccessScope(code({ office_ids: ['o1', 'o2'] }), depts);
    expect(s.officeInScope('o1')).toBe(true);
    expect(s.officeInScope('o2')).toBe(true);
    expect(s.officeInScope('o3')).toBe(false);
    expect(s.deptInScope('d1')).toBe(true);
    expect(s.deptInScope('d3')).toBe(true);
    expect(s.deptInScope('d4')).toBe(false);
  });

  it('individually selected departments count even from unselected offices', () => {
    const s = getAccessScope(code({ office_ids: ['o1'], department_ids: ['d4'] }), depts);
    expect(s.deptInScope('d1')).toBe(true);
    expect(s.deptInScope('d2')).toBe(true);
    expect(s.deptInScope('d4')).toBe(true);
    expect(s.deptInScope('d3')).toBe(false);
  });

  it('can narrow selected offices to only explicitly selected departments', () => {
    const s = getAccessScope(
      code({ office_ids: ['o1'], department_ids: ['d2'] }),
      depts,
      { departmentSelectionOverridesOffices: true }
    );
    expect(s.officeInScope('o1')).toBe(true);
    expect(s.deptInScope('d2')).toBe(true);
    expect(s.deptInScope('d1')).toBe(false);
    expect(s.deptInScope('d3')).toBe(false);
  });

  it('department-only selection scopes to just those departments', () => {
    const s = getAccessScope(code({ department_ids: ['d3'] }), depts);
    expect(s.deptInScope('d3')).toBe(true);
    expect(s.deptInScope('d1')).toBe(false);
  });

  it('falls back to legacy single office/department columns', () => {
    const s = getAccessScope(code({ office_id: 'o2' }), depts);
    expect(s.deptInScope('d3')).toBe(true);
    expect(s.deptInScope('d1')).toBe(false);
    const s2 = getAccessScope(code({ department_id: 'd4' }), depts);
    expect(s2.deptInScope('d4')).toBe(true);
    expect(s2.deptInScope('d1')).toBe(false);
  });
});
