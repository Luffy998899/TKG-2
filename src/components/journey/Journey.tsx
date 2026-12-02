import Image from 'next/image';
import { imageMeta } from '@/lib/images';
import { JourneyHero } from './JourneyHero';
import { heroDivisions } from '@/config/hero-divisions';

/** The glass photo carousel is the homepage's only introductory experience. */
export function Journey() {
  const backdrop = imageMeta('hero-backdrop');
  const photoCount = heroDivisions.length;

  return (
    <section id="glass-scroll-track" aria-labelledby="journey-heading" className="tkg-glass-track" style={{ height: `calc(100svh + ${Math.max(0, photoCount - 1) * 70}svh)` }}>
    <div data-header-dark className="tkg-home-hero on-night relative isolate overflow-hidden bg-night">
      {backdrop && <div aria-hidden className="pointer-events-none absolute inset-0">
        <Image src={backdrop.src} alt="" fill priority sizes="100vw" placeholder="blur"
          blurDataURL={backdrop.blurDataURL} className="object-cover" />
      </div>}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-night/35" />
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night via-night/62 to-night/10" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-night/85 via-night/45 to-transparent md:w-[62%]" />
      <div className="shell absolute inset-0 z-10 w-full"><JourneyHero /></div>
    </div>
    </section>
  );
}
