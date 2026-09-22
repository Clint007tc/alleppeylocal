import React from 'react';

const included = [
  'Trained local host',
  'Company-owned vehicle with safety equipment',
  'Helmets provided',
  'Authentic Kerala breakfast',
  'Selected activities and experiences',
  'Photography moments',
  'Personalised route and pace',
];

const notIncluded = [
  'Hotel pickup from outside designated zones',
  'Personal travel insurance',
  'Gratuities (entirely optional)',
  'Any personal purchases',
];

const toBring = [
  'Comfortable clothing',
  'Sunscreen',
  'Water bottle',
  'Camera or phone',
  'Comfortable footwear',
  'Light rain protection (seasonal)',
];

export default function ExperienceInclusions() {
  return (
    <div className="animate-on-scroll space-y-8">
      {/* Included */}
      <div>
        <h2 className="font-fraunces text-2xl text-foreground font-medium mb-5">What&apos;s Included</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {included?.map((item) => (
            <div key={item} className="flex items-start gap-3 bg-primary/5 border border-primary/10 rounded-xl px-4 py-3">
              <span className="text-sand text-sm mt-0.5 flex-shrink-0">✓</span>
              <span className="text-sm text-foreground">{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Not Included */}
      <div>
        <h2 className="font-fraunces text-xl text-foreground font-medium mb-4">What&apos;s Not Included</h2>
        <div className="space-y-2">
          {notIncluded?.map((item) => (
            <div key={item} className="flex items-start gap-3 text-muted">
              <span className="text-muted/50 text-sm mt-0.5 flex-shrink-0">—</span>
              <span className="text-sm">{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* What to Bring */}
      <div>
        <h2 className="font-fraunces text-xl text-foreground font-medium mb-4">What to Bring</h2>
        <div className="grid sm:grid-cols-2 gap-2">
          {toBring?.map((item) => (
            <div key={item} className="flex items-center gap-2 text-sm text-muted">
              <span className="w-1.5 h-1.5 rounded-full bg-sand flex-shrink-0" />
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}