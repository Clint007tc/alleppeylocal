'use client';

import React from 'react';
import type { SessionConfig } from '@/lib/sessions/types';
import BookingWidget from '@/components/booking/BookingWidget';

interface EveningBookingWidgetProps {
  session: SessionConfig | null;
}

export default function EveningBookingWidget({ session }: EveningBookingWidgetProps) {
  return <BookingWidget session={session} sessionType="evening" />;
}