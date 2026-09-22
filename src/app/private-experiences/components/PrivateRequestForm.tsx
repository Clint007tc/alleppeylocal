'use client';

import React, { useState } from 'react';

const experienceOptions = [
  { value: 'couple', label: '🌹 Couple Retreat' },
  { value: 'family', label: '👨‍👩‍👧‍👦 Family Adventure' },
  { value: 'photography', label: '📷 Photography Tour' },
  { value: 'celebration', label: '🥂 Celebration Experience' },
  { value: 'other', label: '✦ Something else entirely' },
];

const guestOptions = ['1–2', '3–5', '6–10', '10+'];

interface FormState {
  name: string;
  email: string;
  whatsapp: string;
  experienceType: string;
  guests: string;
  date: string;
  duration: string;
  notes: string;
}

export default function PrivateRequestForm() {
  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    whatsapp: '',
    experienceType: '',
    guests: '',
    date: '',
    duration: '',
    notes: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleGuestSelect = (val: string) => {
    setForm((prev) => ({ ...prev, guests: val }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const msg = encodeURIComponent(
      `Hi Hidden Road Tours! I'd like to request a private experience.\n\nName: ${form.name}\nExperience: ${form.experienceType}\nGuests: ${form.guests}\nDate: ${form.date}\nDuration: ${form.duration}\nNotes: ${form.notes}`
    );
    window.open(`https://wa.me/919774412301?text=${msg}`, '_blank');
    setSubmitted(true);
  };

  const inputBase =
    'w-full bg-cream/60 border border-border rounded-2xl px-4 py-3 text-sm text-foreground placeholder:text-muted focus:outline-none focus:border-primary/50 focus:ring-2 focus:ring-primary/10 transition-all';

  return (
    <section className="bg-primary py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        {/* Heading */}
        <div className="text-center mb-10 sm:mb-12 animate-on-scroll">
          <p className="text-xs font-semibold uppercase tracking-widest text-sand mb-3">Request a Custom Itinerary</p>
          <h2 className="font-fraunces text-section-lg text-primary-foreground font-medium mb-4">
            Tell us what you're dreaming of
          </h2>
          <p className="text-primary-foreground/60 text-base max-w-lg mx-auto leading-relaxed">
            No booking engine, no fixed slots. Share your vision and we'll come back within 24 hours with a bespoke plan.
          </p>
        </div>

        {submitted ? (
          <div className="bg-primary-foreground/8 border border-primary-foreground/15 rounded-3xl p-8 sm:p-10 text-center animate-on-scroll">
            <div className="text-4xl mb-4">🌿</div>
            <h3 className="font-fraunces text-2xl text-primary-foreground font-medium mb-2">Request sent!</h3>
            <p className="text-primary-foreground/60 text-sm leading-relaxed max-w-sm mx-auto">
              We've opened WhatsApp with your details. We'll reply within 24 hours with a tailored itinerary.
            </p>
            <button
              onClick={() => setSubmitted(false)}
              className="mt-6 text-sand text-sm font-medium hover:underline"
            >
              Submit another request
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-primary-foreground/5 border border-primary-foreground/12 rounded-3xl p-6 sm:p-8 space-y-5 animate-on-scroll"
          >
            {/* Name + Contact row */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-widest text-primary-foreground/50 mb-2">
                  Your Name *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder="Priya & Arjun"
                  value={form.name}
                  onChange={handleChange}
                  className={inputBase}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-widest text-primary-foreground/50 mb-2">
                  WhatsApp Number *
                </label>
                <input
                  type="tel"
                  name="whatsapp"
                  required
                  placeholder="+91 XXXXX XXXXX"
                  value={form.whatsapp}
                  onChange={handleChange}
                  className={inputBase}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-widest text-primary-foreground/50 mb-2">
                Email (optional)
              </label>
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                className={inputBase}
              />
            </div>

            {/* Experience Type */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-widest text-primary-foreground/50 mb-2">
                Experience Type *
              </label>
              <select
                name="experienceType"
                required
                value={form.experienceType}
                onChange={handleChange}
                className={inputBase}
              >
                <option value="" disabled>Select an experience…</option>
                {experienceOptions.map((opt) => (
                  <option key={opt.value} value={opt.label}>{opt.label}</option>
                ))}
              </select>
            </div>

            {/* Guests */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-widest text-primary-foreground/50 mb-2">
                Number of Guests *
              </label>
              <div className="flex flex-wrap gap-2">
                {guestOptions.map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleGuestSelect(g)}
                    className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
                      form.guests === g
                        ? 'bg-sand text-white border-sand shadow-sm'
                        : 'bg-cream/10 border-primary-foreground/20 text-primary-foreground/70 hover:border-sand/50 hover:text-primary-foreground'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Date + Duration row */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-widest text-primary-foreground/50 mb-2">
                  Preferred Date
                </label>
                <input
                  type="date"
                  name="date"
                  value={form.date}
                  onChange={handleChange}
                  className={inputBase}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-widest text-primary-foreground/50 mb-2">
                  Preferred Duration
                </label>
                <select
                  name="duration"
                  value={form.duration}
                  onChange={handleChange}
                  className={inputBase}
                >
                  <option value="">Flexible / not sure</option>
                  <option value="2–3 hours">2–3 hours</option>
                  <option value="Half day (4–5 hours)">Half day (4–5 hours)</option>
                  <option value="Full day (7–8 hours)">Full day (7–8 hours)</option>
                  <option value="Multi-day">Multi-day</option>
                </select>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-widest text-primary-foreground/50 mb-2">
                Tell us more — what are you hoping for?
              </label>
              <textarea
                name="notes"
                rows={4}
                placeholder="e.g. It's our anniversary — we'd love a sunrise on the water, a floating breakfast, and maybe a visit to a local toddy shop in the afternoon…"
                value={form.notes}
                onChange={handleChange}
                className={`${inputBase} resize-none`}
              />
            </div>

            {/* Submit */}
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <button
                type="submit"
                className="flex-1 bg-sand text-white font-semibold py-4 rounded-2xl hover:bg-accent transition-colors shadow-lg hover:shadow-[0_8px_30px_rgba(192,122,58,0.4)] text-sm sm:text-base"
              >
                Send via WhatsApp →
              </button>
              <a
                href="mailto:hello@hiddenroadtours.com"
                className="flex-1 border border-primary-foreground/20 text-primary-foreground/75 font-medium py-4 rounded-2xl hover:bg-primary-foreground/8 transition-colors text-center text-sm sm:text-base"
              >
                Send by Email instead
              </a>
            </div>

            <p className="text-center text-xs text-primary-foreground/35 pt-1">
              We reply within 24 hours · No payment until you confirm the itinerary
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
