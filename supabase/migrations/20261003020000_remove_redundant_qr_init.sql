-- Cleanup migration: Remove redundant Step 6 QR initialization artifacts
-- Created to undo unwanted artifacts from 20261003010000_step6_qr_init_subhash.sql
-- This migration is minimal, idempotent where practical, and non-destructive
-- to legitimate QR functionality.
--
-- DO NOT modify:
--   public.shop_qr_codes
--   public.increment_qr_scan_count(text)
--   qr-assets bucket (keep it)
--   qr_assets_public_read policy
--   qr_assets_admin_write policy
--   qr_assets_admin_update policy
--   qr_assets_admin_delete policy

-- ============================================================
-- 1. REMOVE ANONYMOUS STORAGE WRITE POLICIES
--    These were added by step6 and violate the intended
--    security posture (anon users must NOT write to qr-assets)
-- ============================================================

DROP POLICY IF EXISTS "qr_assets_anon_write" ON storage.objects;
DROP POLICY IF EXISTS "qr_assets_anon_update" ON storage.objects;

-- Also remove the service_role policies added by step6.
-- The canonical QR route uses the authenticated admin session,
-- not the service_role key, so these are also unnecessary.
DROP POLICY IF EXISTS "qr_assets_service_write" ON storage.objects;
DROP POLICY IF EXISTS "qr_assets_service_update" ON storage.objects;

-- ============================================================
-- 2. REVOKE EXECUTE PRIVILEGES ON init_shop_qr
--    Before dropping the function, revoke any grants.
-- ============================================================

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname = 'init_shop_qr'
  ) THEN
    REVOKE EXECUTE ON FUNCTION public.init_shop_qr(TEXT, TEXT, TEXT, TEXT, TEXT) FROM anon;
    REVOKE EXECUTE ON FUNCTION public.init_shop_qr(TEXT, TEXT, TEXT, TEXT, TEXT) FROM authenticated;
  END IF;
END;
$$;

-- ============================================================
-- 3. DROP init_shop_qr FUNCTION
--    This function is not used by the canonical QR route
--    (POST /api/admin/shop/qr) and was only created for the
--    redundant Step 6 initialization flow.
--    The canonical route uses the authenticated admin session
--    and inserts directly into shop_qr_codes.
-- ============================================================

DROP FUNCTION IF EXISTS public.init_shop_qr(TEXT, TEXT, TEXT, TEXT, TEXT);

-- ============================================================
-- VERIFICATION QUERIES (run manually after applying):
--
-- A. QR table remains empty:
--    SELECT COUNT(*) FROM public.shop_qr_codes;
--    Expected: 0
--
-- B. increment_qr_scan_count still exists:
--    SELECT p.proname, p.prosecdef
--    FROM pg_proc p
--    JOIN pg_namespace n ON n.oid = p.pronamespace
--    WHERE n.nspname = 'public' AND p.proname = 'increment_qr_scan_count';
--    Expected: 1 row, prosecdef = true
--
-- C. init_shop_qr no longer exists:
--    SELECT p.proname
--    FROM pg_proc p
--    JOIN pg_namespace n ON n.oid = p.pronamespace
--    WHERE n.nspname = 'public' AND p.proname = 'init_shop_qr';
--    Expected: 0 rows
--
-- D. Storage policies (no anon INSERT/UPDATE on qr-assets):
--    SELECT schemaname, tablename, policyname, roles, cmd
--    FROM pg_policies
--    WHERE schemaname = 'storage'
--      AND tablename = 'objects'
--      AND (policyname ILIKE '%qr%' OR qual ILIKE '%qr-assets%' OR with_check ILIKE '%qr-assets%')
--    ORDER BY policyname;
--    Expected: only public SELECT + authenticated admin INSERT/UPDATE/DELETE
-- ============================================================
