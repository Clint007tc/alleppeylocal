-- Step 5: QR code image storage columns + storage bucket + atomic scan increment function
-- Additive migration only — no table drops, no data changes

-- 1. Add image URL columns to shop_qr_codes (nullable, additive)
ALTER TABLE public.shop_qr_codes
  ADD COLUMN IF NOT EXISTS png_url TEXT,
  ADD COLUMN IF NOT EXISTS svg_url TEXT;

-- 2. Create qr-assets storage bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'qr-assets',
  'qr-assets',
  true,
  5242880,
  ARRAY['image/png', 'image/svg+xml']
)
ON CONFLICT (id) DO NOTHING;

-- 3. Storage RLS: public read
DROP POLICY IF EXISTS "qr_assets_public_read" ON storage.objects;
CREATE POLICY "qr_assets_public_read"
  ON storage.objects FOR SELECT TO public
  USING (bucket_id = 'qr-assets');

-- 4. Storage RLS: admin write
DROP POLICY IF EXISTS "qr_assets_admin_write" ON storage.objects;
CREATE POLICY "qr_assets_admin_write"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'qr-assets'
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

DROP POLICY IF EXISTS "qr_assets_admin_update" ON storage.objects;
CREATE POLICY "qr_assets_admin_update"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'qr-assets'
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

DROP POLICY IF EXISTS "qr_assets_admin_delete" ON storage.objects;
CREATE POLICY "qr_assets_admin_delete"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'qr-assets'
    AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- 5. Atomic scan increment function (server-side only, no client increment)
CREATE OR REPLACE FUNCTION public.increment_qr_scan_count(p_token TEXT)
RETURNS TABLE(shop_slug TEXT, destination_url TEXT, active BOOLEAN, revoked_at TIMESTAMPTZ)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_qr_id UUID;
  v_active BOOLEAN;
  v_revoked_at TIMESTAMPTZ;
  v_destination_url TEXT;
  v_shop_slug TEXT;
BEGIN
  -- Look up QR by token
  SELECT q.id, q.active, q.revoked_at, q.destination_url, s.slug
  INTO v_qr_id, v_active, v_revoked_at, v_destination_url, v_shop_slug
  FROM public.shop_qr_codes q
  JOIN public.shops s ON s.id = q.shop_id
  WHERE q.token = p_token;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  -- Only increment if active and not revoked
  IF v_active = true AND v_revoked_at IS NULL THEN
    UPDATE public.shop_qr_codes
    SET scan_count = scan_count + 1
    WHERE id = v_qr_id;
  END IF;

  RETURN QUERY SELECT v_shop_slug, v_destination_url, v_active, v_revoked_at;
END;
$$;

-- Grant execute to public (the function itself enforces logic)
GRANT EXECUTE ON FUNCTION public.increment_qr_scan_count(TEXT) TO public;

-- 6. Update shop_qr_codes public read policy to include revoked_at IS NULL check
-- (already done in step4a but ensure it's correct)
DROP POLICY IF EXISTS "shop_qr_codes_public_read" ON public.shop_qr_codes;
CREATE POLICY "shop_qr_codes_public_read"
  ON public.shop_qr_codes FOR SELECT TO public
  USING (active = true AND revoked_at IS NULL);
