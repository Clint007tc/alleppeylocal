import React from 'react';

const destinations = [
  { city: 'ALLEPPEY', status: 'NOW', active: true, description: 'Backwaters, paddy fields, fishing culture, local food' },
  { city: 'KOCHI', status: 'SOON', active: false, description: 'Fort Kochi, spice markets, colonial history, street food' },
  { city: 'MUNNAR', status: 'SOON', active: false, description: 'Tea estates, hill stations, tribal culture, mountain roads' },
  { city: 'GOA', status: 'FUTURE', active: false, description: 'Old Goa, fishing villages, local markets, coastal life' },
];

export default function BrandExpansionSection() {
  return (
    <section className="bg-background py-16 sm:py-20 md:py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="animate-on-scroll mb-10 sm:mb-14">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-lime border border-lime/30 rounded-full px-3 py-1 mb-4">
            Where We&apos;re Going
          </span>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <h2 className="font-fraunces text-section-lg text-foreground leading-tight">
              THE ROAD
              <br />
              <span className="italic genz-text-gradient">DOESN&apos;T END HERE.</span>
            </h2>
            <p className="text-muted-foreground text-sm max-w-xs leading-relaxed">
              Alleppey is where we begin. Hidden Road Tours is a destination-independent brand built to travel.
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {destinations?.map((dest, i) => (
            <div
              key={dest?.city}
              className={`animate-on-scroll rounded-2xl p-6 border transition-all duration-300`}
              style={{
                transitionDelay: `${i * 80}ms`,
                background: dest?.active ? 'linear-gradient(135deg, #7C3AED, #EC4899)' : '#13131A',
                borderColor: dest?.active ? 'transparent' : '#2A2A3A',
              }}
            >
              <div className="flex items-start justify-between mb-4">
                <span className={`text-xs font-semibold uppercase tracking-widest px-2.5 py-1 rounded-full ${
                  dest?.active
                    ? 'bg-white/20 text-white'
                    : dest?.status === 'SOON' ? 'bg-lime/15 text-lime border border-lime/30' : 'bg-muted/10 text-muted-foreground border border-border'
                }`}>
                  {dest?.status}
                </span>
              </div>
              <h3 className={`font-fraunces text-2xl font-medium mb-2 ${
                dest?.active ? 'text-white' : 'text-foreground'
              }`}>
                {dest?.city}
              </h3>
              <p className={`text-xs leading-relaxed ${
                dest?.active ? 'text-white/65' : 'text-muted-foreground'
              }`}>
                {dest?.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center animate-on-scroll">
          <p className="text-muted-foreground text-sm">
            Hidden Road Tours is a brand, not a location. The same philosophy. Different roads.
          </p>
        </div>
      </div>
    </section>
  );
}
