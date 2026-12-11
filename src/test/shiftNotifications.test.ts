import { describe, expect, it } from 'vitest';
import { getEntryAdminRoute, getEntryOfficeRoute, getScopedShiftNotifications } from '@/lib/shiftNotifications';
import { getAccessScope } from '@/lib/accessScope';

describe('getEntryOfficeRoute', () => {
    it('builds a route from the department office mapping', () => {
        const route = getEntryOfficeRoute(
            { id: 'entry-42', department_id: 'dept-7', office_id: null },
            [{ id: 'dept-7', office_id: 'office-9' }]
        );

        expect(route).toBe('/office/office-9?entry=entry-42&dept=dept-7');
    });

    it('prefers an explicit office id when present on the entry', () => {
        const route = getEntryOfficeRoute(
            { id: 'entry-5', department_id: 'dept-2', office_id: 'office-1' },
            [{ id: 'dept-2', office_id: 'office-9' }]
        );

        expect(route).toBe('/office/office-1?entry=entry-5&dept=dept-2');
    });

    it('falls back to the current sub-admin office scope when the entry has no office id', () => {
        const route = getEntryOfficeRoute(
            { id: 'entry-88', department_id: null, office_id: null },
            [],
            { office_id: 'office-15', department_id: 'dept-21' }
        );

        expect(route).toBe('/office/office-15?entry=entry-88&dept=dept-21');
    });
});

describe('getEntryAdminRoute', () => {
    it('opens the admin entries tab with the target entry selected', () => {
        const route = getEntryAdminRoute(
            { id: 'entry-42', department_id: 'dept-7', office_id: null },
            [{ id: 'dept-7', office_id: 'office-9' }]
        );

        expect(route).toBe('/admin?tab=entries&office=office-9&dept=dept-7&entry=entry-42');
    });

    it('uses the assigned department and office when entry scope is incomplete', () => {
        const route = getEntryAdminRoute(
            { id: 'entry-88', department_id: null, office_id: null },
            [],
            { office_id: 'office-15', department_id: 'dept-21' }
        );

        expect(route).toBe('/admin?tab=entries&office=office-15&dept=dept-21&entry=entry-88');
    });

    it('uses the notification snapshot to locate entries without an entry id', () => {
        const route = getEntryAdminRoute(
            { department_id: 'dept-7', name: 'Alex Doe', extension: '123' },
            [{ id: 'dept-7', office_id: 'office-9' }]
        );

        expect(route).toBe('/admin?tab=entries&office=office-9&dept=dept-7&name=Alex+Doe&extension=123');
    });
});

describe('getScopedShiftNotifications', () => {
    it('only returns expiring shifts from the sub-admin assigned department', () => {
        const departments = [
            { id: 'dept-a', office_id: 'office-a' },
            { id: 'dept-b', office_id: 'office-a' },
        ];
        const scope = getAccessScope({ role: 'sub_admin', department_ids: ['dept-a'] }, departments);
        const entries = [
            { id: 'visible-entry', department_id: 'dept-a', shift: 'day', shift_to: '2026-11-09' },
            { id: 'other-department-entry', department_id: 'dept-b', shift: 'night', shift_to: '2026-11-09' },
            { id: 'other-date-entry', department_id: 'dept-a', shift: 'day', shift_to: '2026-11-10' },
        ];

        expect(getScopedShiftNotifications(entries, '2026-11-09', scope.entryInScope).map((entry) => entry.id))
            .toEqual(['visible-entry']);
    });

    it('includes every department in an assigned office but excludes other offices', () => {
        const departments = [
            { id: 'dept-a', office_id: 'office-a' },
            { id: 'dept-b', office_id: 'office-a' },
            { id: 'dept-c', office_id: 'office-b' },
        ];
        const scope = getAccessScope({ role: 'sub_admin', office_ids: ['office-a'] }, departments);
        const entries = departments.map((department) => ({
            id: department.id,
            department_id: department.id,
            shift: 'night',
            shift_to: '2026-11-09',
        }));

        expect(getScopedShiftNotifications(entries, '2026-11-09', scope.entryInScope).map((entry) => entry.id))
            .toEqual(['dept-a', 'dept-b']);
    });
});
