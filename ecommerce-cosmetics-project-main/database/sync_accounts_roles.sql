-- Keep accounts.role compatible with application RBAC.
UPDATE public.accounts
SET role = 'customer'
WHERE role IS NULL
   OR lower(trim(role)) NOT IN ('admin', 'manager', 'staff', 'customer');

UPDATE public.accounts
SET role = lower(trim(role))
WHERE role IS NOT NULL;

DO $$
DECLARE
  constraint_record record;
BEGIN
  FOR constraint_record IN
    SELECT conname
    FROM pg_constraint
    WHERE conrelid = 'public.accounts'::regclass
      AND contype = 'c'
      AND pg_get_constraintdef(oid) ILIKE '%role%'
  LOOP
    EXECUTE format('ALTER TABLE public.accounts DROP CONSTRAINT IF EXISTS %I', constraint_record.conname);
  END LOOP;
END $$;

ALTER TABLE public.accounts
  ALTER COLUMN role SET DEFAULT 'customer',
  ALTER COLUMN role SET NOT NULL,
  ALTER COLUMN is_active SET DEFAULT true,
  ALTER COLUMN is_active SET NOT NULL;

ALTER TABLE public.accounts
 ADD CONSTRAINT accounts_role_check
CHECK (role IN ('admin', 'manager', 'staff', 'customer'));

-- Verify: all role values should satisfy the constraint.
DO $$
DECLARE
  invalid_count bigint;
BEGIN
  SELECT count(*) INTO invalid_count
  FROM public.accounts
  WHERE role IS NULL OR role NOT IN ('admin', 'manager', 'staff', 'customer');

  IF invalid_count > 0 THEN
    RAISE EXCEPTION 'accounts.role still contains % invalid values', invalid_count;
  END IF;
END $$;
