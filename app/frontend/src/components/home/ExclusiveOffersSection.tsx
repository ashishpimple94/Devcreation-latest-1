'use client';

import { ScrollAnimate } from '@/components/ScrollAnimate';
import Link from 'next/link';


const PERKS = [
  {
    title: 'Exclusive Offers',
    highlight: 'Seasonal Curations',
    description: 'Special seasonal pricing, curated gift hampers, and VIP subscriber secret drops.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  },
  {
    title: 'Free Samples',
    highlight: 'With Every Order',
    description: 'Receive a complimentary sample tester of our newest fragrance creation in every package.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
      </svg>
    ),
  },
  {
    title: 'Express Shipping',
    highlight: 'Pan-India Delivery',
    description: 'Safe, temperature-insulated express courier delivery right to your doorstep.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="1" y="3" width="15" height="13" />
        <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </svg>
    ),
  },
  {
    title: 'Personalized Gifting',
    highlight: 'Custom Wax Seal',
    description: 'Handwritten message card with our signature gold wax seal and satin ribbon.',
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="20 12 20 22 4 22 4 12" />
        <rect x="2" y="7" width="20" height="5" />
        <line x1="12" y1="22" x2="12" y2="7" />
        <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
        <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
      </svg>
    ),
  },
];

export function ExclusiveOffersSection() {
  return (
    <section className="dc-perks dc-section" aria-labelledby="dc-perks-heading">
      <div className="dc-shell">
        <ScrollAnimate direction="up" className="dc-perks-heading">
          <h2 id="dc-perks-heading">Thoughtfully crafted.<br /> Beautifully gifted.</h2>
          <Link href="/categories/gift-sets" className="dc-light-link">Explore gifting sets <span aria-hidden="true">&#8599;</span></Link>
        </ScrollAnimate>
        <div className="dc-perks-grid">
          {PERKS.map((perk, idx) => (
            <ScrollAnimate key={perk.title} direction="up" delay={idx * 80} className="dc-perk">
              <span className="dc-perk-icon" aria-hidden="true">{perk.icon}</span>
              <span className="dc-eyebrow">{perk.highlight}</span>
              <h3>{perk.title}</h3>
              <p>{perk.description}</p>
            </ScrollAnimate>
          ))}
        </div>
      </div>
    </section>
  );
}
