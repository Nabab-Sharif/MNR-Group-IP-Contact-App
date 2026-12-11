CREATE OR REPLACE FUNCTION public.access_code_can_manage_department(
  _access_code_id uuid,
  _department_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT CASE
    WHEN jsonb_typeof(ac.department_ids) = 'array'
      AND jsonb_array_length(ac.department_ids) > 0
      THEN ac.department_ids ? d.id::text
    WHEN ac.department_id IS NOT NULL
      THEN ac.department_id = d.id
    WHEN jsonb_typeof(ac.office_ids) = 'array'
      AND jsonb_array_length(ac.office_ids) > 0
      THEN ac.office_ids ? d.office_id::text
    WHEN ac.office_id IS NOT NULL
      THEN ac.office_id = d.office_id
    ELSE true
  END
  FROM public.access_codes ac
  JOIN public.departments d ON d.id = _department_id
  WHERE ac.id = _access_code_id
    AND ac.is_active = true;
$$;

REVOKE ALL ON FUNCTION public.access_code_can_manage_department(uuid, uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.access_code_write(
  _code text,
  _table text,
  _action text,
  _payload jsonb DEFAULT '{}'::jsonb,
  _id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_id uuid;
  v_role app_role;
  v_cols text;
  v_vals text;
  v_sql text;
  v_row jsonb;
  v_target_department_id uuid;
  v_new_department_id uuid;
BEGIN
  IF _code IS NULL OR length(trim(_code)) = 0 THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  SELECT id, role INTO v_id, v_role
  FROM public.access_codes
  WHERE code = trim(_code) AND is_active = true
  LIMIT 1;

  IF v_id IS NULL THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  IF _action = 'touch' THEN
    UPDATE public.access_codes SET last_active = now() WHERE id = v_id;
    RETURN NULL;
  END IF;

  IF _table NOT IN ('offices','departments','phone_entries','access_codes','entry_edit_logs') THEN
    RAISE EXCEPTION 'Access denied';
  END IF;
  IF _action NOT IN ('insert','update','delete') THEN
    RAISE EXCEPTION 'Access denied';
  END IF;
  IF v_role NOT IN ('admin','sub_admin') THEN
    RAISE EXCEPTION 'Access denied';
  END IF;
  IF _table = 'access_codes' AND v_role <> 'admin' THEN
    RAISE EXCEPTION 'Access denied';
  END IF;
  IF _id IS NULL AND _action <> 'insert' AND _table <> 'entry_edit_logs' THEN
    RAISE EXCEPTION 'Access denied';
  END IF;

  IF v_role = 'sub_admin' THEN
    IF _table NOT IN ('phone_entries','entry_edit_logs') THEN
      RAISE EXCEPTION 'Access denied';
    END IF;

    IF _table = 'phone_entries' THEN
      IF _action = 'insert' THEN
        v_new_department_id := NULLIF(_payload->>'department_id', '')::uuid;
        IF v_new_department_id IS NULL
          OR NOT COALESCE(public.access_code_can_manage_department(v_id, v_new_department_id), false) THEN
          RAISE EXCEPTION 'Access denied';
        END IF;
      ELSE
        SELECT department_id INTO v_target_department_id
        FROM public.phone_entries
        WHERE id = _id;

        IF v_target_department_id IS NULL
          OR NOT COALESCE(public.access_code_can_manage_department(v_id, v_target_department_id), false) THEN
          RAISE EXCEPTION 'Access denied';
        END IF;

        IF _action = 'update' AND _payload ? 'department_id' THEN
          v_new_department_id := NULLIF(_payload->>'department_id', '')::uuid;
          IF v_new_department_id IS NULL
            OR NOT COALESCE(public.access_code_can_manage_department(v_id, v_new_department_id), false) THEN
            RAISE EXCEPTION 'Access denied';
          END IF;
        END IF;
      END IF;
    ELSE
      IF _action <> 'insert'
        OR _payload->>'editor_code_id' IS DISTINCT FROM v_id::text
        OR NOT COALESCE(
          public.access_code_can_manage_department(
            v_id,
            NULLIF(_payload->>'department_id', '')::uuid
          ),
          false
        ) THEN
        RAISE EXCEPTION 'Access denied';
      END IF;
    END IF;
  END IF;

  IF _action = 'insert' THEN
    SELECT string_agg(quote_ident(k), ', '), string_agg('r.' || quote_ident(k), ', ')
      INTO v_cols, v_vals
    FROM jsonb_object_keys(COALESCE(_payload, '{}'::jsonb)) AS k;

    IF v_cols IS NULL THEN
      RAISE EXCEPTION 'Access denied';
    END IF;

    v_sql := format(
      'INSERT INTO public.%1$I (%2$s) SELECT %3$s FROM jsonb_populate_record(NULL::public.%1$I, $1) AS r RETURNING to_jsonb(public.%1$I.*)',
      _table, v_cols, v_vals);
    EXECUTE v_sql INTO v_row USING _payload;

  ELSIF _action = 'update' THEN
    SELECT string_agg(quote_ident(k), ', '), string_agg('r.' || quote_ident(k), ', ')
      INTO v_cols, v_vals
    FROM jsonb_object_keys(COALESCE(_payload, '{}'::jsonb)) AS k;

    IF v_cols IS NULL THEN
      RAISE EXCEPTION 'Access denied';
    END IF;

    IF _id IS NULL THEN
      v_sql := format(
        'UPDATE public.%1$I AS t SET (%2$s) = (SELECT %3$s FROM jsonb_populate_record(NULL::public.%1$I, $1) AS r) RETURNING to_jsonb(t.*)',
        _table, v_cols, v_vals);
      EXECUTE v_sql INTO v_row USING _payload;
    ELSE
      v_sql := format(
        'UPDATE public.%1$I AS t SET (%2$s) = (SELECT %3$s FROM jsonb_populate_record(NULL::public.%1$I, $1) AS r) WHERE t.id = $2 RETURNING to_jsonb(t.*)',
        _table, v_cols, v_vals);
      EXECUTE v_sql INTO v_row USING _payload, _id;
    END IF;

  ELSE
    IF _id IS NULL THEN
      EXECUTE format('DELETE FROM public.%1$I', _table);
      v_row := NULL;
    ELSE
      v_sql := format('DELETE FROM public.%1$I AS t WHERE t.id = $1 RETURNING to_jsonb(t.*)', _table);
      EXECUTE v_sql INTO v_row USING _id;
    END IF;
  END IF;

  RETURN v_row;
END;
$$;

REVOKE ALL ON FUNCTION public.access_code_write(text, text, text, jsonb, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.access_code_write(text, text, text, jsonb, uuid) TO anon, authenticated;
