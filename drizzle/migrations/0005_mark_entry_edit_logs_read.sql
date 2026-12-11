-- Mark entry_edit_logs read. Direct bulk UPDATE via the Data API is blocked
-- ("UPDATE requires a WHERE clause"), so the read-all action goes through a
-- security-definer function, mirroring clear_entry_edit_logs.
CREATE OR REPLACE FUNCTION public.mark_entry_edit_logs_read(_code text, _id uuid DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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
  IF _id IS NOT NULL THEN
    UPDATE public.entry_edit_logs SET is_read = true WHERE id = _id;
  ELSE
    UPDATE public.entry_edit_logs SET is_read = true WHERE NOT is_read;
  END IF;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$function$;

GRANT EXECUTE ON FUNCTION public.mark_entry_edit_logs_read(text, uuid) TO anon, authenticated, service_role;
