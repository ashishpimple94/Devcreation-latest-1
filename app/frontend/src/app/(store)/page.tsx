import Link from 'next/link';
import { ScrollAnimate } from '@/components/ScrollAnimate';
import { ProductCard } from '@/components/product/ProductCard';
import { CinematicHero } from '@/components/home/CinematicHero';
import { HowToUseSection } from '@/components/home/HowToUseSection';
import { ExclusiveOffersSection } from '@/components/home/ExclusiveOffersSection';
import { productService } from '@/services/product.service';
import type { Product } from '@/types';
import '@/components/home/HomeEditorial.css';

// Revalidate periodically; product data is cached on the backend via Redis too.
export const revalidate = 60;

export default async function HomePage() {
  let products: Product[] = [];
  try {
    const res = await productService.list({ limit: 12 });
    products = res.items;
  } catch {
    products = [];
  }

  return (
    <>
      {/* Cinematic Devcreation brand story */}
      <CinematicHero />

      <div className="dc-editorial">
        <section id="collection" className="dc-collection dc-section">
          <div className="dc-shell">
            <ScrollAnimate direction="up" className="dc-section-heading">
              <div>
                <span className="dc-eyebrow">Featured Collection</span>
                <h2>Artisanal Scents,<br /> Endless Elegance.</h2>
              </div>
              <div className="dc-heading-aside">
                <p>Every wax sachet and candle is handcrafted with 100% natural soy wax and fine fragrance oils. Poured in small batches for lasting aroma.</p>
                <Link href="/products" className="dc-text-link">Explore the collection <span aria-hidden="true">&#8599;</span></Link>
              </div>
            </ScrollAnimate>
            {products.length === 0 ? (
              <div className="dc-empty">
                <p>Our collection is being restocked.</p>
                <Link href="/products" className="dc-text-link">Browse products <span aria-hidden="true">&#8599;</span></Link>
              </div>
            ) : (
              <div className="dc-product-grid">
                {products.map((product, i) => (
                  <ScrollAnimate key={product._id} direction="up" delay={(i % 4) * 80}>
                    <ProductCard product={product} editorial />
                  </ScrollAnimate>
                ))}
              </div>
            )}
          </div>
        </section>
        <HowToUseSection />
        <ExclusiveOffersSection />
      </div>
    </>
  );
}
