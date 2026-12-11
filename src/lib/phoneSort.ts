import { Department, PhoneEntry } from '@/types/phone';

const naturalExtensionCollator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: 'base',
});

const byCreated = (a: PhoneEntry, b: PhoneEntry) =>
  new Date(a.created_at).getTime() - new Date(b.created_at).getTime();

const firstNumber = (value?: string | null) => {
  const match = (value || '').trim().match(/\d+/);
  return match ? Number(match[0]) : Number.POSITIVE_INFINITY;
};

const byExtensionNumber = (a: PhoneEntry, b: PhoneEntry) => {
  const aExt = (a.extension || '').trim();
  const bExt = (b.extension || '').trim();
  const numberDiff = firstNumber(aExt) - firstNumber(bExt);

  if (numberDiff !== 0) return numberDiff;

  const naturalDiff = naturalExtensionCollator.compare(aExt, bExt);
  if (naturalDiff !== 0) return naturalDiff;

  return byCreated(a, b);
};

export const sortPhoneEntriesByExtension = (entries: PhoneEntry[]) => {
  const withExt = entries.filter(e => e.extension && e.extension.trim() !== '');
  const withoutExt = entries.filter(e => !e.extension || e.extension.trim() === '');

  return [
    ...withExt.sort(byExtensionNumber),
    ...withoutExt.sort(byCreated),
  ];
};

export const sortEmergencyEntries = (
  entries: PhoneEntry[],
  departments: Pick<Department, 'id' | 'name' | 'sort_order'>[] = []
) => {
  const withExtension = entries.filter(e => e.extension && e.extension.trim() !== '');
  const night = entries.filter(e =>
    !(e.extension && e.extension.trim() !== '') && (e as any).shift === 'night'
  );
  const day = entries.filter(e =>
    !(e.extension && e.extension.trim() !== '') && (e as any).shift === 'day'
  );
  const remaining = entries.filter(e =>
    !(e.extension && e.extension.trim() !== '') &&
    !['night', 'day'].includes((e as any).shift)
  );

  const departmentOrder = new Map(
    [...departments]
      .sort((a, b) => {
        const orderA = a.sort_order ?? Number.POSITIVE_INFINITY;
        const orderB = b.sort_order ?? Number.POSITIVE_INFINITY;
        return orderA - orderB || naturalExtensionCollator.compare(a.name, b.name);
      })
      .map((department, index) => [department.id, index])
  );
  const byDepartment = (a: PhoneEntry, b: PhoneEntry) => {
    const orderA = departmentOrder.get(a.department_id) ?? Number.POSITIVE_INFINITY;
    const orderB = departmentOrder.get(b.department_id) ?? Number.POSITIVE_INFINITY;
    return orderA - orderB ||
      naturalExtensionCollator.compare(a.department_id, b.department_id) ||
      byCreated(a, b);
  };

  return [
    ...sortPhoneEntriesByExtension(withExtension),
    ...night.sort(byDepartment),
    ...day.sort(byDepartment),
    ...sortPhoneEntriesByExtension(remaining),
  ];
};