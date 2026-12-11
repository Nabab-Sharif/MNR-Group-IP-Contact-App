ALTER TABLE public.access_codes ADD COLUMN IF NOT EXISTS office_ids jsonb DEFAULT NULL;
ALTER TABLE public.access_codes ADD COLUMN IF NOT EXISTS department_ids jsonb DEFAULT NULL;
COMMENT ON COLUMN public.access_codes.office_ids IS 'Optional multi-unit scope: json array of offices.id values. Falls back to office_id when null.';
COMMENT ON COLUMN public.access_codes.department_ids IS 'Optional multi-department scope: json array of departments.id values. Falls back to department_id when null.';

CREATE OR REPLACE FUNCTION public.clear_entry_edit_logs(_code text)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role app_role;
  v_count integer;
BEGIN
  IF _code IS NULL OR length(trim(_code)) = 0 THEN
    RAISE EXCEPTION 'Access denied';
  END IF;
  SELECT role INTO v_role FROM public.access_codes WHERE code = trim(_code) AND is_active = true LIMIT 1;
  IF v_role IS NULL OR v_role <> 'admin' THEN
    RAISE EXCEPTION 'Access denied';
  END IF;
  DELETE FROM public.entry_edit_logs WHERE id IS NOT NULL;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

GRANT EXECUTE ON FUNCTION public.clear_entry_edit_logs(text) TO anon, authenticated, service_role;