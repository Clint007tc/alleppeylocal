'use client';
import React, { useState } from 'react';
import Image from 'next/image';

interface FoodItem {
  name: string;
  desc: string;
  emoji: string;
  image: string;
  alt: string;
  tagline: string;
  ingredients: string[];
  cultural: string;
  whereToFind: string;
  whatMakesItSpecial: string;
  dietaryTags: string[];
}

const foodItems: FoodItem[] = [
{
  name: 'Karimeen Pollichathu',
  desc: 'Pearl spot fish in banana leaf',
  emoji: '🐟',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1de7ad5a9-1773827829090.png",
  alt: 'Karimeen pollichathu — Kerala pearl spot fish wrapped and grilled in banana leaf with spices, served on a wooden platter',
  tagline: 'The crown jewel of Alleppey cuisine',
  ingredients: ['Pearl spot fish (Karimeen)', 'Coconut oil', 'Shallots', 'Green chillies', 'Ginger & garlic paste', 'Turmeric', 'Red chilli powder', 'Curry leaves', 'Banana leaf'],
  cultural: 'Karimeen (pearl spot fish) is native to the backwaters of Kerala and has been a staple of the fishing communities around Alleppey for centuries. The pollichathu method — wrapping the marinated fish in banana leaf and slow-cooking it over a wood fire — was developed by backwater fishermen who cooked their catch directly on the boat.',
  whereToFind: 'Found in almost every local home and backwater shack around Alleppey. Our host families prepare it fresh from the morning catch, sourced directly from the backwater canals surrounding Kuttanad.',
  whatMakesItSpecial: 'The banana leaf imparts a subtle earthy aroma that no pan or oven can replicate. The fish is so fresh it flakes apart at the touch. This is the dish that defines Alleppey — you cannot leave without trying it.',
  dietaryTags: ['Seafood', 'Gluten-free', 'Dairy-free']
},
{
  name: 'Appam & Stew',
  desc: 'Lacy rice hoppers with coconut milk stew',
  emoji: '🫓',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_162d66235-1773305925406.png",
  alt: 'Appam — lacy white Kerala rice hoppers with crispy edges and soft centre, served alongside a bowl of creamy coconut milk vegetable stew',
  tagline: 'The breakfast that feels like a hug',
  ingredients: ['Raw rice', 'Coconut milk', 'Yeast', 'Sugar', 'Salt', 'Vegetables (potato, carrot, beans)', 'Whole spices (cardamom, cloves, cinnamon)', 'Coconut milk (stew)'],
  cultural: 'Appam has roots in Kerala\'s Syrian Christian community, dating back over 1,500 years. The dish reflects the unique cultural blend of Kerala — a fermented rice batter technique that may have arrived with early Arab traders, combined with the region\'s abundant coconut. It remains the quintessential Kerala breakfast across all communities.',
  whereToFind: 'Served at our morning experience breakfast stop — a family home in a quiet backwater village where the grandmother has been making appam on the same cast-iron pan for over 40 years.',
  whatMakesItSpecial: 'The contrast of the crispy lacy edges and the pillowy soft centre, soaked in a delicate coconut milk stew, is unlike anything else. The fermentation gives it a slight tang that balances the sweetness of the coconut perfectly.',
  dietaryTags: ['Vegetarian', 'Vegan (stew variant)', 'Gluten-free']
},
{
  name: 'Puttu & Kadala Curry',
  desc: 'Steamed rice cylinders with black chickpea curry',
  emoji: '🥥',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1ac899aac-1766579843932.png",
  alt: 'Puttu — cylindrical steamed rice and coconut cake served alongside a dark, spiced kadala curry made from black chickpeas in a Kerala clay bowl',
  tagline: 'The working man\'s power breakfast',
  ingredients: ['Rice flour', 'Grated coconut', 'Salt', 'Water', 'Black chickpeas (kadala)', 'Onion', 'Tomato', 'Coconut milk', 'Garam masala', 'Curry leaves', 'Mustard seeds'],
  cultural: 'Puttu is one of the oldest foods in Kerala, with references in ancient Tamil Sangam literature. It was the traditional breakfast of farmers and fishermen — high in carbohydrates and protein, easy to prepare, and deeply satisfying. The combination with kadala curry (black chickpea) is a Kerala institution, eaten by millions every morning.',
  whereToFind: 'Prepared fresh at our village breakfast stop. The puttu is steamed in a traditional bamboo or metal puttu kutti (steamer), a vessel you\'ll find in every Kerala kitchen.',
  whatMakesItSpecial: 'The texture is extraordinary — crumbly yet moist, with layers of coconut woven through the rice. The earthy, spiced kadala curry provides the perfect counterpoint. It\'s humble food done with absolute mastery.',
  dietaryTags: ['Vegetarian', 'Vegan', 'Gluten-free']
},
{
  name: 'Kerala Fish Curry',
  desc: 'Tangy red fish curry in clay pot',
  emoji: '🍲',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_1e835ecd0-1773827832169.png",
  alt: 'Kerala fish curry — deep red tangy fish curry with kokum, cooked in a traditional black clay pot, garnished with curry leaves and served with red rice',
  tagline: 'Sour, spicy, and utterly addictive',
  ingredients: ['Fresh fish (seer fish or sardines)', 'Kudampuli (Gamboge / Malabar tamarind)', 'Coconut oil', 'Shallots', 'Green chillies', 'Ginger', 'Turmeric', 'Red chilli powder', 'Fenugreek seeds', 'Curry leaves'],
  cultural: 'The use of kudampuli (Gamboge) instead of tamarind is what makes Kerala fish curry unique in all of India. This souring agent, a dried fruit native to the Western Ghats, has been used in Kerala cooking for over 2,000 years. The clay pot (manchatti) is essential — it imparts a mineral depth that no metal vessel can replicate.',
  whereToFind: 'Served as part of our lunch experience with local host families. The curry is always cooked in a traditional manchatti clay pot that has been seasoned over years of use.',
  whatMakesItSpecial: 'The kudampuli gives it a unique fruity sourness that is completely different from tamarind. Cooked in coconut oil and left to rest overnight, the flavours deepen into something extraordinary. This is the curry that Kerala expats miss most when they leave home.',
  dietaryTags: ['Seafood', 'Gluten-free', 'Dairy-free']
},
{
  name: 'Banana Leaf Sadhya',
  desc: 'Festive vegetarian feast on banana leaf',
  emoji: '🍃',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_17c33cf88-1786201505316.png",
  alt: 'Kerala sadhya — elaborate vegetarian feast with over 20 dishes including rice, sambar, avial, thoran, pickles and payasam served on a fresh green banana leaf',
  tagline: 'A feast that is also a ceremony',
  ingredients: ['Red rice', 'Sambar', 'Rasam', 'Avial (mixed vegetables in coconut)', 'Thoran (stir-fried vegetables)', 'Olan (ash gourd in coconut milk)', 'Pachadi', 'Pickle (inji puli)', 'Papadam', 'Payasam (dessert)'],
  cultural: 'The sadhya is Kerala\'s most sacred culinary tradition, served at weddings, Onam festival, and religious celebrations. The placement of each dish on the banana leaf follows a strict protocol — sweet items on the left, sour in the middle, bitter at the top. Eating with your right hand, mixing rice and curries together, is not just acceptable — it\'s the correct way.',
  whereToFind: 'Offered on special request during our private experiences and on Onam festival days. Our host families prepare a full 20+ dish sadhya using recipes passed down through generations.',
  whatMakesItSpecial: 'No two sadhyas are identical — each family has their own recipes for avial, their own pickle, their own payasam. The banana leaf itself is not just a plate; it adds a subtle flavour and has natural antibacterial properties. Eating a sadhya is participating in 2,000 years of Kerala culture.',
  dietaryTags: ['Vegetarian', 'Vegan (most dishes)', 'Gluten-free']
},
{
  name: 'Prawn Moilee',
  desc: 'Delicate coconut milk prawn curry',
  emoji: '🦐',
  image: "https://img.rocket.new/generatedImages/rocket_gen_img_195120f78-1783842195031.png",
  alt: 'Kerala prawn moilee — large fresh prawns in a pale golden, delicate coconut milk curry with turmeric and green chillies, served in a white bowl',
  tagline: 'Gentle, fragrant, and deeply coastal',
  ingredients: ['Fresh backwater prawns', 'Coconut milk (thick & thin)', 'Turmeric', 'Green chillies', 'Ginger', 'Shallots', 'Curry leaves', 'Coconut oil', 'Lemon juice'],
  cultural: 'Moilee is a dish of Kerala\'s coastal Christian communities, particularly the Syrian Christians of central Kerala. Unlike the fiery red curries of the region, moilee is deliberately gentle — a pale golden curry that lets the freshness of the seafood speak. It reflects the Portuguese influence on Kerala\'s coastal cuisine from the 16th century.',
  whereToFind: 'Prepared by our host families near the backwater canals where the prawns are sourced fresh each morning. The prawns used are the small, sweet backwater variety — far more flavourful than farmed prawns.',
  whatMakesItSpecial: 'The restraint is what makes it remarkable. No overpowering spices — just fresh prawns, coconut milk, and a whisper of turmeric and green chilli. The freshness of the backwater prawns makes this dish impossible to replicate anywhere else.',
  dietaryTags: ['Seafood', 'Gluten-free', 'Dairy-free']
}];


export default function LocalDiningSection() {
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);

  return (
    <section className="bg-primary py-16 sm:py-20 md:py-28 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <div className="absolute inset-0 hero-grain pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-12 sm:mb-16 animate-on-scroll">
          <span className="inline-block text-xs font-semibold uppercase tracking-widest text-sand border border-sand/30 rounded-full px-3 py-1 mb-5">
            Local Food
          </span>
          <h2 className="font-fraunces text-section-lg text-primary-foreground font-medium leading-tight mb-5">
            Come <span className="italic text-sand">hungry.</span>
          </h2>
          <p className="text-primary-foreground/65 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto mb-2">
            Some of the best parts of Kerala don&apos;t happen in restaurants.
          </p>
          <p className="text-primary-foreground/50 text-sm sm:text-base leading-relaxed max-w-2xl mx-auto">
            We work with carefully selected local hosts to create intimate dining experiences featuring authentic Kerala food. Tap any dish to learn its story.
          </p>
        </div>

        {/* Food Image Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mb-10 sm:mb-14">
          {foodItems.map((item, idx) =>
          <button
            key={item.name}
            onClick={() => setSelectedFood(item)}
            className="group relative overflow-hidden rounded-2xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-sand/60 animate-on-scroll"
            style={{ transitionDelay: `${idx * 60}ms`, aspectRatio: '1/1' }}
            aria-label={`View details about ${item.name}`}>
            
              <Image
              src={item.image}
              alt={item.alt}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-110"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              loading="lazy"
            />
            
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              {/* Tap hint */}
              <div className="absolute top-3 right-3 bg-white/20 backdrop-blur-sm rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </div>
              {/* Text */}
              <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4">
                <p className="text-white font-semibold text-sm sm:text-base leading-tight">{item.name}</p>
                <p className="text-white/65 text-xs mt-0.5 hidden sm:block">{item.desc}</p>
              </div>
            </button>
          )}
        </div>

        {/* Dietary tags */}
        <div className="flex flex-wrap gap-2 justify-center animate-on-scroll">
          {['Vegetarian available', 'Seafood', 'Vegan options', 'Allergy-aware', 'Gluten-free options'].map((tag) =>
          <span key={tag} className="text-xs text-primary-foreground/55 bg-primary-foreground/5 border border-primary-foreground/10 rounded-full px-3 py-1">
              {tag}
            </span>
          )}
        </div>
      </div>

      {/* Food Detail Modal */}
      {selectedFood &&
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
        role="dialog"
        aria-modal="true"
        aria-label={`Details about ${selectedFood.name}`}>
        
          {/* Backdrop */}
          <div
          className="absolute inset-0 bg-black/75 backdrop-blur-sm"
          onClick={() => setSelectedFood(null)} />
        

          {/* Modal Panel */}
          <div className="relative bg-[#1a1a1a] w-full sm:max-w-2xl max-h-[92vh] sm:max-h-[88vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl shadow-2xl">
            {/* Hero Image */}
            <div className="relative overflow-hidden rounded-t-3xl sm:rounded-t-3xl flex-shrink-0" style={{ height: '14rem' }}>
              <Image
                src={selectedFood.image}
                alt={selectedFood.alt}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, 672px"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1a1a1a] via-transparent to-transparent" />
              {/* Close button */}
              <button
              onClick={() => setSelectedFood(null)}
              className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm text-white rounded-full p-2 hover:bg-black/70 transition-colors"
              aria-label="Close">
              
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              {/* Emoji */}
              <div className="absolute bottom-4 left-5 text-4xl">{selectedFood.emoji}</div>
            </div>

            {/* Content */}
            <div className="px-5 sm:px-7 pb-8 pt-4">
              <h3 className="font-fraunces text-2xl sm:text-3xl text-white font-medium mb-1">{selectedFood.name}</h3>
              <p className="text-sand text-sm italic mb-1">{selectedFood.tagline}</p>
              <p className="text-white/50 text-sm mb-6">{selectedFood.desc}</p>

              {/* Dietary tags */}
              <div className="flex flex-wrap gap-2 mb-7">
                {selectedFood.dietaryTags.map((tag) =>
              <span key={tag} className="text-xs text-sand/80 bg-sand/10 border border-sand/20 rounded-full px-3 py-1">
                    {tag}
                  </span>
              )}
              </div>

              {/* Sections */}
              <div className="space-y-6">
                {/* Ingredients */}
                <div>
                  <h4 className="text-white/40 text-xs font-semibold uppercase tracking-widest mb-3">Key Ingredients</h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedFood.ingredients.map((ing) =>
                  <span key={ing} className="text-xs text-white/75 bg-white/8 border border-white/10 rounded-lg px-3 py-1.5">
                        {ing}
                      </span>
                  )}
                  </div>
                </div>

                {/* Cultural Background */}
                <div>
                  <h4 className="text-white/40 text-xs font-semibold uppercase tracking-widest mb-3">Cultural Background</h4>
                  <p className="text-white/70 text-sm leading-relaxed">{selectedFood.cultural}</p>
                </div>

                {/* Where to Find */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                  <h4 className="text-white/40 text-xs font-semibold uppercase tracking-widest mb-2">Where You&apos;ll Try This</h4>
                  <p className="text-white/70 text-sm leading-relaxed">{selectedFood.whereToFind}</p>
                </div>

                {/* What Makes It Special */}
                <div>
                  <h4 className="text-white/40 text-xs font-semibold uppercase tracking-widest mb-3">What Makes It Special</h4>
                  <p className="text-white/70 text-sm leading-relaxed">{selectedFood.whatMakesItSpecial}</p>
                </div>
              </div>

              {/* CTA */}
              <div className="mt-8 pt-6 border-t border-white/10">
                <p className="text-white/40 text-xs text-center mb-4">This dish is part of your Hidden Road Tours experience</p>
                <button
                onClick={() => setSelectedFood(null)}
                className="w-full bg-sand text-primary font-semibold text-sm py-3.5 rounded-xl hover:bg-sand/90 transition-colors">
                
                  Explore More Dishes
                </button>
              </div>
            </div>
          </div>
        </div>
      }
    </section>);

}