-- Step 6: QR Initialization function for Subhash Hotel
-- Creates a SECURITY DEFINER function to allow server-side QR record creation
-- and a storage policy for the initialization flow.
-- DO NOT modify any other tables.

-- Add storage policy to allow service-role uploads (for server-side QR generation)
DROP POLICY IF EXISTS "qr_assets_service_write" ON storage.objects;
CREATE POLICY "qr_assets_service_write"
  ON storage.objects FOR INSERT TO service_role
  WITH CHECK (bucket_id = 'qr-assets');

DROP POLICY IF EXISTS "qr_assets_service_update" ON storage.objects;
CREATE POLICY "qr_assets_service_update"
  ON storage.objects FOR UPDATE TO service_role
  USING (bucket_id = 'qr-assets');

-- Also allow anon uploads to qr-assets (needed for server-side API using anon key)
DROP POLICY IF EXISTS "qr_assets_anon_write" ON storage.objects;
CREATE POLICY "qr_assets_anon_write"
  ON storage.objects FOR INSERT TO anon
  WITH CHECK (bucket_id = 'qr-assets');

DROP POLICY IF EXISTS "qr_assets_anon_update" ON storage.objects;
CREATE POLICY "qr_assets_anon_update"
  ON storage.objects FOR UPDATE TO anon
  USING (bucket_id = 'qr-assets');

-- Create a SECURITY DEFINER function to initialize QR for a shop by slug
-- This is called server-side from the API route using the anon key
CREATE OR REPLACE FUNCTION public.init_shop_qr(
  p_shop_slug TEXT,
  p_token TEXT,
  p_destination_url TEXT,
  p_png_url TEXT DEFAULT NULL,
  p_svg_url TEXT DEFAULT NULL
)
RETURNS TABLE (
  id UUID,
  shop_id UUID,
  token TEXT,
  destination_url TEXT,
  active BOOLEAN,
  scan_count INTEGER,
  created_at TIMESTAMPTZ,
  revoked_at TIMESTAMPTZ,
  png_url TEXT,
  svg_url TEXT,
  already_existed BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_shop_id UUID;
  v_existing_id UUID;
  v_qr_id UUID;
BEGIN
  -- Find the shop
  SELECT s.id INTO v_shop_id
  FROM public.shops s
  WHERE s.slug = p_shop_slug
  LIMIT 1;

  IF v_shop_id IS NULL THEN
    RAISE EXCEPTION 'Shop not found: %', p_shop_slug;
  END IF;

  -- Check for existing active QR
  SELECT q.id INTO v_existing_id
  FROM public.shop_qr_codes q
  WHERE q.shop_id = v_shop_id
    AND q.active = true
    AND q.revoked_at IS NULL
  LIMIT 1;

  IF v_existing_id IS NOT NULL THEN
    -- Return existing QR
    RETURN QUERY
      SELECT q.id, q.shop_id, q.token, q.destination_url, q.active,
             q.scan_count, q.created_at, q.revoked_at, q.png_url, q.svg_url,
             true AS already_existed
      FROM public.shop_qr_codes q
      WHERE q.id = v_existing_id;
    RETURN;
  END IF;

  -- Insert new QR record
  INSERT INTO public.shop_qr_codes (
    shop_id, token, destination_url, active, scan_count, png_url, svg_url
  )
  VALUES (
    v_shop_id, p_token, p_destination_url, true, 0, p_png_url, p_svg_url
  )
  RETURNING shop_qr_codes.id INTO v_qr_id;

  -- Return the new record
  RETURN QUERY
    SELECT q.id, q.shop_id, q.token, q.destination_url, q.active,
           q.scan_count, q.created_at, q.revoked_at, q.png_url, q.svg_url,
           false AS already_existed
    FROM public.shop_qr_codes q
    WHERE q.id = v_qr_id;
END;
$$;

-- Grant execute to anon and authenticated roles so the API can call it
GRANT EXECUTE ON FUNCTION public.init_shop_qr(TEXT, TEXT, TEXT, TEXT, TEXT) TO anon, authenticated;
