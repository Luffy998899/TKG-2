import Link from 'next/link';
import Image from 'next/image';

export function LightingHero({ home = false }: { home?: boolean }) {
  const prefix = home ? '/services/permanent-lighting' : '';
  return <section data-header-dark className="lighting-hero on-night lighting-intro">
    <div className="shell lighting-intro-grid">
      <div className="lighting-intro-copy">
        <h1>Light up the<br />way you <span>live.</span></h1>
        <p className="lighting-intro-description">Permanent outdoor lighting.<br />Made for your home. Ready for every occasion.</p>
        <div className="lighting-intro-actions">
          <Link href={`${prefix}#lighting-consultation`} className="btn btn-primary">Request my lighting design <span aria-hidden="true">↗</span></Link>
          <Link href={`${prefix}#lighting-projects`} className="lighting-text-link">See the lighting <span aria-hidden="true">↓</span></Link>
        </div>
        <p className="lighting-coverage">Serving the Lower Mainland<br />and the Fraser Valley.</p>
      </div>
      <figure className="lighting-intro-figure">
        <div className="lighting-intro-photo"><Image src="/media/lighting/tkg-lighting-home.webp" alt="Multicolour roofline lighting on a house at dusk, with two TKG Ventures vehicles in the driveway" fill priority sizes="(min-width: 1024px) 56vw, 100vw" className="object-cover" /></div>
        <figcaption><span>Outdoor lighting by TKG Ventures</span><a href={`${prefix}#lighting-projects`}>Explore the details <span aria-hidden="true">↗</span></a></figcaption>
      </figure>
    </div>
    <div className="shell lighting-intro-bottom"><p>Everyday evenings. Festive nights. Your home, in its best light.</p><a href={`${prefix}#lighting-consultation`}>A personal design for your property <span aria-hidden="true">↗</span></a></div>
  </section>;
}
