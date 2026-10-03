'use client';

import { redirect } from 'next/navigation';

export default function QrInitRedirect() {
  redirect('/admin/shop');
}
