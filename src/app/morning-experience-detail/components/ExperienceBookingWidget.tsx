'use client';

import React from 'react';
import type { SessionConfig } from '@/lib/sessions/types';
import BookingWidget from '@/components/booking/BookingWidget';

interface ExperienceBookingWidgetProps {
  session: SessionConfig | null;
}

export default function ExperienceBookingWidget({ session }: ExperienceBookingWidgetProps) {
  return <BookingWidget session={session} sessionType="morning" />;
}