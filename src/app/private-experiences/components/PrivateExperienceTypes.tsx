import React from 'react';
import AppImage from '@/components/ui/AppImage';

const experiences = [
{
  id: 'couple',
  emoji: '🌹',
  label: 'Couple Retreat',
  tagline: 'Just the two of you',
  description: 'A private sunrise on the backwaters, a floating breakfast, and an afternoon in the paddy fields — no other guests, no shared boats. Designed around your pace.',
  highlights: ['Private boat, no shared groups', 'Sunrise or sunset timing', 'Floating breakfast or dinner', 'Flower-decorated vessel option'],
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_140702800-1772448482099.png",
  alt: 'Couple sitting together on a wooden boat at sunset over calm Kerala backwaters, romantic golden light',
  span: 'lg:col-span-2',
  tall: true
},
{
  id: 'family',
  emoji: '👨‍👩‍👧‍👦',
  label: 'Family Adventure',
  tagline: 'All ages, all wonder',
  description: 'Slow mornings on the water, village visits, and toddy-tapper stories — paced for children and grandparents alike.',
  highlights: ['Flexible pace & duration', 'Child-friendly activities', 'Up to 10 guests', 'Village cooking demo option'],
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_17b416d7f-1767942903460.png",
  alt: 'Happy family on a traditional Kerala wooden boat, children pointing at birds over the backwaters',
  span: 'lg:col-span-1',
  tall: false
},
{
  id: 'photography',
  emoji: '📷',
  label: 'Photography Tour',
  tagline: 'Golden hour, your frame',
  description: 'Pre-dawn departures, access to fishermen\'s routes, and a local guide who knows exactly where the light falls. Built for serious photographers.',
  highlights: ['Pre-dawn & golden-hour slots', 'Fishermen & village access', 'Tripod-stable boat deck', 'RAW-light itinerary planning'],
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1958cc303-1772360044422.png",
  alt: 'Photographer with camera on a boat capturing misty Kerala backwaters at dawn, silhouette of fishing nets',
  span: 'lg:col-span-1',
  tall: false
},
{
  id: 'celebration',
  emoji: '🥂',
  label: 'Celebration Experience',
  tagline: 'Birthdays, anniversaries & more',
  description: 'Mark the moment on the water. Decorated boat, curated local food, live music, and a private sunset — we handle every detail.',
  highlights: ['Custom boat decoration', 'Local musicians available', 'Curated Kerala feast', 'Surprise coordination support'],
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_140702800-1772448482099.png",
  alt: 'Festively decorated traditional Kerala boat with flowers and candles on the backwaters at dusk',
  span: 'lg:col-span-2',
  tall: true
}];


export default function PrivateExperienceTypes() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
      <div className="mb-10 sm:mb-14 animate-on-scroll">
        <p className="text-xs font-semibold uppercase tracking-widest text-sand mb-3">Four Ways to Go Private</p>
        <h2 className="font-fraunces text-section-lg text-foreground font-medium max-w-2xl">
          Choose your experience type
        </h2>
        <p className="text-muted mt-3 text-base max-w-xl leading-relaxed">
          Each is a starting point. Tell us what you have in mind and we'll shape the day around it.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {experiences?.map((exp, i) =>
        <div
          key={exp?.id}
          className={`group relative overflow-hidden rounded-3xl bg-card border border-border card-hover animate-on-scroll ${exp?.span} ${exp?.tall ? 'min-h-[420px] sm:min-h-[460px]' : 'min-h-[340px] sm:min-h-[380px]'}`}
          style={{ animationDelay: `${i * 80}ms` }}>
          
            {/* Image */}
            <div className="absolute inset-0">
              <AppImage
              src={exp?.image}
              alt={exp?.alt}
              fill
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
            
              <div className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent" />
            </div>

            {/* Content */}
            <div className="relative h-full flex flex-col justify-end p-5 sm:p-6">
              {/* Badge */}
              <span className="absolute top-4 left-4 text-xs font-semibold bg-primary-foreground/15 backdrop-blur-sm border border-primary-foreground/20 text-primary-foreground rounded-full px-3 py-1">
                {exp?.emoji} {exp?.label}
              </span>

              <p className="text-sand text-xs font-semibold uppercase tracking-widest mb-1.5">{exp?.tagline}</p>
              <p className="text-primary-foreground/80 text-sm leading-relaxed mb-4 max-w-sm">{exp?.description}</p>

              {/* Highlights */}
              <ul className="space-y-1.5">
                {exp?.highlights?.map((h) =>
              <li key={h} className="flex items-center gap-2 text-xs text-primary-foreground/65">
                    <span className="w-1 h-1 rounded-full bg-sand flex-shrink-0" />
                    {h}
                  </li>
              )}
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Divider note */}
      <div className="mt-10 sm:mt-12 flex items-center gap-4 animate-on-scroll">
        <div className="flex-1 h-px bg-border" />
        <p className="text-xs text-muted text-center px-2 max-w-xs">
          All private experiences are fully custom — duration, route, and inclusions are built around your request.
        </p>
        <div className="flex-1 h-px bg-border" />
      </div>
    </section>);

}