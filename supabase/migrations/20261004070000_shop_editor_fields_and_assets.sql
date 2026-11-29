-- Migration: Shop Editor Fields + shop-assets Storage Bucket
-- Adds minimum new columns for hero/story content editing
-- Creates shop-assets bucket for direct image uploads

-- ── 1. Add new columns to shops ──────────────────────────────────────────────
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'shops' AND column_name = 'hero_eyebrow'
  ) THEN
    ALTER TABLE public.shops ADD COLUMN hero_eyebrow text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'shops' AND column_name = 'hero_title'
  ) THEN
    ALTER TABLE public.shops ADD COLUMN hero_title text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'shops' AND column_name = 'hero_description'
  ) THEN
    ALTER TABLE public.shops ADD COLUMN hero_description text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'shops' AND column_name = 'story_heading'
  ) THEN
    ALTER TABLE public.shops ADD COLUMN story_heading text;
  END IF;
END $$;

-- ── 2. Create shop-assets storage bucket ─────────────────────────────────────
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'shop-assets',
  'shop-assets',
  true,
  10485760, -- 10 MB
  ARRAY['image/png', 'image/jpeg', 'image/jpg', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- ── 3. Storage RLS policies for shop-assets ───────────────────────────────────

-- Public read (SELECT) — anyone can view/download
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND policyname = 'shop_assets_public_read'
  ) THEN
    CREATE POLICY shop_assets_public_read
      ON storage.objects FOR SELECT
      USING (bucket_id = 'shop-assets');
  END IF;
END $$;

-- Admin INSERT — only authenticated admin can upload
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND policyname = 'shop_assets_admin_insert'
  ) THEN
    CREATE POLICY shop_assets_admin_insert
      ON storage.objects FOR INSERT
      WITH CHECK (
        bucket_id = 'shop-assets'
        AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
      );
  END IF;
END $$;

-- Admin UPDATE — only authenticated admin can replace
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND policyname = 'shop_assets_admin_update'
  ) THEN
    CREATE POLICY shop_assets_admin_update
      ON storage.objects FOR UPDATE
      USING (
        bucket_id = 'shop-assets'
        AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
      );
  END IF;
END $$;

-- Admin DELETE — only authenticated admin can delete
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND policyname = 'shop_assets_admin_delete'
  ) THEN
    CREATE POLICY shop_assets_admin_delete
      ON storage.objects FOR DELETE
      USING (
        bucket_id = 'shop-assets'
        AND (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
      );
  END IF;
END $$;
