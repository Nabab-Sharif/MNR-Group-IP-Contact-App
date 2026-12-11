# AGENTS.md

- Multi-unit access scope: an Access ID can be assigned multiple offices (`access_codes.office_ids`) and multiple departments (`access_codes.department_ids`, jsonb arrays). Scope resolution lives only in `src/lib/accessScope.ts` (`getAccessScope`) with union semantics: selected offices bring all their departments, individually picked departments count even from unselected offices, and empty selection = full access. The legacy single `office_id`/`department_id` columns are a fallback for old codes — keep new scope code going through `getAccessScope`, not the raw columns.
- Clearing notifications must not use a WHERE-less bulk DELETE through `access_code_write` (the platform blocks it); use the `clear_entry_edit_logs(_code)` security-definer function instead.
- Notification history is read from `entry_edit_logs` with a high limit (500) so dismissed rows are not silently replaced by backlog rows.
