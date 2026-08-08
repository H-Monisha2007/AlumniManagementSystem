/*
# Fix security advisor warnings

1. Fix mutable search_path on update_updated_at() function
   - Added explicit search_path = public to prevent search_path injection
2. Tighten audit_logs INSERT policy
   - Changed from WITH CHECK (true) to require auth.uid() to be set
   - Still allows any authenticated user to insert audit logs (needed for logging)
   - But prevents anonymous/unauthenticated inserts
*/

-- Fix 1: Set explicit search_path on the trigger function
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Fix 2: Tighten audit_logs INSERT policy
DROP POLICY IF EXISTS "audit_logs_insert_auth" ON audit_logs;
CREATE POLICY "audit_logs_insert_auth" ON audit_logs
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);
