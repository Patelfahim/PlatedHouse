import { Link } from 'react-router-dom';

const team = [
  { name: 'Aria Varma', role: 'Creative Director', icon: 'palette' },
  { name: 'Julian Chen', role: 'Lead Material Scientist', icon: 'science' },
  { name: 'Elena Rossi', role: 'Artisan Liaison', icon: 'diversity_3' },
];

const philosophy = [
  {
    icon: 'water_drop',
    title: 'Fluidity & Form',
    description:
      "Our 'Liquid Glass' signature style mimics the organic flow of molten gold and the crystalline clarity of morning dew.",
  },
  {
    icon: 'light_mode',
    title: 'Light Trapping',
    description:
      'Specially engineered facets that capture and amplify ambient light for a perpetual glow.',
  },
  {
    icon: 'auto_awesome',
    title: 'Tactile Sensation',
    description:
      'Heavier-than-standard alloys provide the reassuring weight of solid 24k gold.',
  },
];

const ethics = [
  'Conflict-free synthetic gemstones',
  'Recycled packaging materials',
  'Carbon-neutral shipping initiatives',
];

export default function OurStory() {
  return (
    <div>
      <section className="relative h-[50vh] min-h-[400px] flex items-center justify-center text-center overflow-hidden bg-on-secondary-fixed">
        <img
          src="https://images.unsplash.com/photo-1602173574767-37ac01994b2a?w=1600&q=80"
          alt="Plated House heritage"
          className="absolute inset-0 w-full h-full object-cover opacity-50"
        />
        <div className="relative z-10 text-white px-margin-mobile">
          <p className="font-label-md text-label-md text-primary-container uppercase tracking-[0.2em] mb-unit-sm">
            Our Heritage
          </p>
          <h1 className="font-display-lg-mobile md:font-display-lg text-display-lg-mobile md:text-display-lg mb-unit-md">
            Luminous Clarity
          </h1>
          <p className="font-body-lg text-body-lg opacity-90 max-w-xl mx-auto">
            Crafting ethereal beauty for the modern luminary.
          </p>
        </div>
      </section>

      <section className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-unit-xl">
        <p className="font-label-md text-label-md text-primary uppercase tracking-widest text-center mb-unit-sm">
          The Philosophy
        </p>
        <h2 className="font-headline-lg text-headline-lg text-on-surface text-center mb-unit-xl">
          The Art of Liquid Glass
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter">
          {philosophy.map((item) => (
            <div key={item.title} className="text-center px-unit-md">
              <span className="material-symbols-outlined text-primary text-4xl mb-unit-sm">
                {item.icon}
              </span>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-2">{item.title}</h3>
              <p className="font-body-md text-body-md text-on-surface-variant">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-surface-container-lowest py-unit-xl">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop grid grid-cols-1 md:grid-cols-2 gap-gutter items-center">
          <div>
            <p className="font-label-md text-label-md text-primary uppercase tracking-widest mb-unit-sm">
              Ethical Choice
            </p>
            <h2 className="font-headline-lg text-headline-lg text-on-surface mb-unit-md">
              Sustainable Elegance
            </h2>
            <ul className="flex flex-col gap-unit-sm">
              {ethics.map((point) => (
                <li key={point} className="flex items-center gap-2 font-body-lg text-body-lg text-on-surface-variant">
                  <span className="material-symbols-outlined text-green-600">check_circle</span>
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl overflow-hidden aspect-[4/3]">
            <img
              src="https://images.unsplash.com/photo-1543294001-f7cd5d7fb516?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
              alt="Sustainable jewellery craftsmanship"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-unit-xl">
        <h2 className="font-headline-lg text-headline-lg text-on-surface text-center mb-2">
          The Visionaries
        </h2>
        <p className="font-body-md text-body-md text-on-surface-variant text-center mb-unit-xl">
          The creative minds behind the Plated House aesthetic.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter">
          {team.map((person) => (
            <div key={person.name} className="text-center">
              <div className="w-24 h-24 rounded-full shiny-gold-gradient mx-auto mb-unit-sm flex items-center justify-center">
                <span className="material-symbols-outlined text-white text-4xl">{person.icon}</span>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface">{person.name}</h3>
              <p className="font-body-md text-sm text-on-surface-variant">{person.role}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="shiny-gold-gradient py-unit-xl text-center text-white">
        <h2 className="font-headline-lg text-headline-lg mb-unit-sm">Ready to Shine?</h2>
        <p className="font-body-lg text-body-lg opacity-90 mb-unit-lg">
          Experience the ethereal beauty of our latest collections.
        </p>
        <Link
          to="/collections"
          className="inline-block bg-white text-primary px-8 py-3 rounded-full font-label-md text-label-md shadow-md hover:shadow-lg transition-shadow"
        >
          Explore Collections
        </Link>
      </section>
    </div>
  );
}
