import { Department } from '@/types/phone';

/** Minimal structural shape so any AccessCode variant (AuthContext, hooks) satisfies it. */
export interface ScopeCode {
  role?: string | null;
  office_id?: string | null;
  department_id?: string | null;
  office_ids?: string[] | null;
  department_ids?: string[] | null;
}

export interface AccessScope {
  /** null means every office is visible */
  officeIds: string[] | null;
  /** null means every department is visible */
  deptIds: string[] | null;
  officeInScope: (officeId: string) => boolean;
  deptInScope: (deptId: string) => boolean;
  entryInScope: (entry: { department_id?: string | null; office_id?: string | null }) => boolean;
}

export interface AccessScopeOptions {
  /** When set, explicit department assignments narrow access within selected offices. */
  departmentSelectionOverridesOffices?: boolean;
}

const FULL: AccessScope = {
  officeIds: null,
  deptIds: null,
  officeInScope: () => true,
  deptInScope: () => true,
  entryInScope: () => true,
};

const toStringArray = (value: unknown, fallback: string | null | undefined): string[] => {
  if (Array.isArray(value) && value.length > 0) return value.filter((v): v is string => typeof v === 'string');
  return fallback ? [fallback] : [];
};

/**
 * Resolves what a signed-in access code can see.
 * Union semantics: selected offices bring ALL their departments; individually
 * selected departments count even when their office was not selected.
 * No selection at all means full access.
 */
export function getAccessScope(
  code: ScopeCode | null | undefined,
  departments: Pick<Department, 'id' | 'office_id'>[],
  options: AccessScopeOptions = {}
): AccessScope {
  if (!code || code.role === 'admin') return FULL;

  const officeIds = toStringArray(code.office_ids, code.office_id);
  const rawDeptIds = toStringArray(code.department_ids, code.department_id);

  if (officeIds.length === 0 && rawDeptIds.length === 0) return FULL;

  const deptIds = new Set(rawDeptIds);
  const departmentSelectionOverridesOffices =
    options.departmentSelectionOverridesOffices && rawDeptIds.length > 0;
  if (officeIds.length > 0 && !departmentSelectionOverridesOffices) {
    departments.forEach(d => {
      if (d.office_id && officeIds.includes(d.office_id)) deptIds.add(d.id);
    });
  }

  const officeHasVisibleDept = (officeId: string) =>
    departments.some(d => d.office_id === officeId && deptIds.has(d.id));

  return {
    officeIds,
    deptIds: Array.from(deptIds),
    officeInScope: (officeId: string) =>
      officeIds.includes(officeId) || officeHasVisibleDept(officeId),
    deptInScope: (deptId: string) => deptIds.has(deptId),
    entryInScope: (entry) => !!entry.department_id && deptIds.has(entry.department_id),
  };
}
