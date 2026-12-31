import Link from 'next/link';
import Image from 'next/image';
import { ScrollAnimate } from '@/components/ScrollAnimate';
import { WhyDevCreationSection } from '@/components/home/WhyDevCreationSection';
import './our-story.css';

export const metadata = {
  title: 'Our Story — Artisanal Craft & Pure Soy Heritage',
  description:
    'Discover the story behind Dev Creation. Pure unbleached soy wax, IFRA-certified fine fragrances, and mindful artisanal craftsmanship handcrafted in India.',
};

const STORY_BLOCKS = [
  {
    eyebrow: 'The beginning',
    title: 'Where it all started',
    img: '/assets/elegant-display-lit-candles-with-golden-holders-marble-table-featuring-decorative-plant_93675-335471.avif',
    alt: 'A warm arrangement of lit candles',
    paras: [
      'We started because the air fresheners and wax products we found all smelled artificial and mass-produced. Nothing felt personal or luxurious.',
      'So we decided to create our own — handmade wax sachets and melts crafted with pure soy wax and premium fragrance oils, designed to bring real elegance to everyday spaces.',
    ],
  },
  {
    eyebrow: 'Our craft',
    title: 'Made with love',
    img: '/assets/Gifting/Waxset.webp',
    alt: 'Handcrafted Dev Creation wax melts and botanical wax sachets in a gift box',
    paras: [
      'Every product is handmade in small batches. We use 100% pure soy wax — paraffin-free, unbleached, and safe for your clothes, wardrobes, and living spaces.',
      'Our fragrance oils are IFRA-certified and carefully layered to feel rich, natural, and long-lasting. Never overpowering, always inviting.',
    ],
  },
  {
    eyebrow: 'The experience',
    title: 'Designed to delight',
    img: '/assets/Gifting/Pasted image (2).webp',
    alt: 'Dev Creation aroma stone gift sets with floral details and fragrance oils',
    paras: [
      'From wardrobes to shaded living spaces, from bathrooms to gifting - our wax sachets are designed to fit seamlessly into your life and elevate every space.',
      'Every piece is thoughtfully packaged and beautiful enough to gift. Because we believe fragrance is one of the most personal presents you can give.',
    ],
  },
];

const VALUES = [
  { title: '100% Handmade', body: 'Every product is crafted by hand with meticulous attention, one small batch at a time.' },
  { title: 'Long Lasting Fragrance', body: 'Premium fragrance oils designed to fill your spaces gently for weeks.' },
  { title: 'Premium Quality', body: 'Pure soy wax and IFRA-compliant fragrance oils — nothing less.' },
  { title: 'Perfect for Gifting', body: 'Elegantly designed and beautifully packaged for every occasion.' },
];

export default function OurStoryPage() {
  return (
    <>
      <section className="dc-our-story-hero" aria-labelledby="dc-our-story-title">
        <div className="dc-our-story-inner">
          <div className="dc-our-story-copy">
            <div className="dc-our-story-title-wrap">
              <h1 id="dc-our-story-title">Our Story<span>.</span></h1>
            </div>
            <p>
              Each Dev Creation product is a labour of love — handcrafted with care, scented with the finest fragrance
              oils, and designed to transform every space it touches.
            </p>
            <a href="#our-craft" className="dc-our-story-link">
              Discover our craft <span aria-hidden="true">&#8595;</span>
            </a>
          </div>
          <div className="dc-our-story-image">
            <Image src="/assets/image3.jpg" alt="A softly glowing candle on natural linen" fill sizes="(max-width: 800px) 100vw, 55vw" priority />
          </div>
        </div>
      </section>

      <div id="our-craft" className="dc-story-chapters">
        {STORY_BLOCKS.map((block, i) => (
          <section key={block.title} className={`dc-story-chapter${i % 2 === 1 ? ' dc-story-chapter-reversed' : ''}`} aria-labelledby={`dc-story-chapter-${i}`}>
            <ScrollAnimate direction="up" className="dc-story-chapter-visual">
              <div className="dc-story-chapter-photo">
                <Image src={block.img} alt={block.alt} fill sizes="(max-width: 800px) 100vw, 50vw" />
              </div>
            </ScrollAnimate>
            <ScrollAnimate direction="up" delay={100} className="dc-story-chapter-copy">
              <span className="dc-story-label">{block.eyebrow}</span>
              <h2 id={`dc-story-chapter-${i}`}>{block.title}</h2>
              {block.paras.map((p) => <p key={p}>{p}</p>)}
            </ScrollAnimate>
          </section>
        ))}
      </div>

      <section className="dc-story-values" aria-labelledby="dc-story-values-heading">
        <div className="dc-story-values-inner">
          <ScrollAnimate direction="up">
            <h2 id="dc-story-values-heading">What we stand for.</h2>
          </ScrollAnimate>
          <div className="dc-story-values-grid">
            {VALUES.map((value, i) => (
              <ScrollAnimate key={value.title} delay={i * 90} className="dc-story-value">
                <h3>{value.title}</h3>
                <p>{value.body}</p>
              </ScrollAnimate>
            ))}
          </div>
        </div>
      </section>

      {/* Why Dev Creation & Craft Comparison */}
      <WhyDevCreationSection />

      <div className="mx-auto h-[1.5px] w-[60px] bg-gold-lt" />

      <section className="px-[var(--pad)] py-[clamp(56px,8vh,100px)] text-center">
        <ScrollAnimate>
          <h2 className="mb-4 font-display-alt text-[clamp(1.8rem,3.6vw,3rem)] font-medium text-ink">Ready to find your fragrance?</h2>
        </ScrollAnimate>
        <ScrollAnimate delay={100}>
          <p className="mx-auto mb-[30px] max-w-[44ch] text-[1.02rem] font-light leading-8">
            Explore our handcrafted collection of luxury wax sachets, melts, and aroma stones.
          </p>
        </ScrollAnimate>
        <ScrollAnimate delay={200}>
          <Link href="/products" className="btn-primary">
            Shop the collection
          </Link>
        </ScrollAnimate>
      </section>
    </>
  );
}
