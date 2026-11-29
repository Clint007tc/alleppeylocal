import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

async function verifyAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, supabase };
  const meta = user.app_metadata as Record<string, string> | undefined;
  return { ok: meta?.role === 'admin', supabase };
}

export async function GET() {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: shops, error } = await supabase
    .from('shops')
    .select('id, name, slug, short_description, tagline, location, owner_name, active, featured, created_at')
    .order('featured', { ascending: false })
    .order('created_at', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ shops: shops ?? [] });
}

export async function POST(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const {
    name, slug, short_description, tagline, story, heritage, location,
    founded_year, owner_name, owner_story, story_attribution,
    image_url, cover_image_url, active, featured, linked_experience_slug,
  } = body;

  if (!name || !slug) return NextResponse.json({ error: 'Name and slug are required' }, { status: 400 });

  const { data, error } = await supabase
    .from('shops')
    .insert({
      name, slug, short_description, tagline, story, heritage, location,
      founded_year: founded_year ? Number(founded_year) : null,
      owner_name, owner_story, story_attribution,
      image_url, cover_image_url,
      active: active ?? true,
      featured: featured ?? false,
      linked_experience_slug: linked_experience_slug || null,
    })
    .select('id, slug')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ shop: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const { ok, supabase } = await verifyAdmin();
  if (!ok) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });

  const allowedFields = [
    'active', 'featured', 'name', 'slug', 'short_description', 'tagline',
    'story', 'heritage', 'location', 'founded_year', 'owner_name', 'owner_story',
    'story_attribution', 'image_url', 'cover_image_url', 'linked_experience_slug', 'photos',
    'hero_eyebrow', 'hero_title', 'hero_description', 'story_heading',
  ];
  const safeUpdates: Record<string, unknown> = {};
  for (const key of allowedFields) {
    if (key in updates) safeUpdates[key] = updates[key];
  }

  const { error } = await supabase.from('shops').update(safeUpdates).eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
