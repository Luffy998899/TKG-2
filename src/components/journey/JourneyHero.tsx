'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { divisionPath } from '@/config/divisions';
import { heroDivisions as picturedDivisions } from '@/config/hero-divisions';
import { useSite } from '@/components/SiteProvider';
import { ArrowIcon, shapeMarks } from '@/components/icons';
import { themeVars } from '@/config/theme';
import { LiquidGlassCirclePlayer } from '@/components/ui/liquid-glass-circle-carousel';

const photos = picturedDivisions.map(({ division, photo, alt }) => ({
  src: `/_next/image?url=${encodeURIComponent(photo.src)}&w=828&q=80`,
  title: division.name,
  alt,
}));

export function JourneyHero() {
  const site = useSite();
  const [progress, setProgress] = useState(0);
  // Let the introduction settle before the scroll starts touring divisions.
  const galleryProgress = Math.max(0, Math.min(1, (progress - 0.08) / 0.92));
  const active = Math.round(galleryProgress * Math.max(0, picturedDivisions.length - 1));
  const current = picturedDivisions[active]?.division;
  const showDivision = progress > 0.045 && Boolean(current);
  const Mark = current ? shapeMarks[current.scene.shape] : null;

  useEffect(() => {
    const track = document.getElementById('glass-scroll-track');
    const stage = track?.querySelector<HTMLElement>('.tkg-home-hero');
    if (!track || !stage) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const distance = track.offsetHeight - stage.offsetHeight;
      const next = distance > 0 ? Math.max(0, Math.min(1, -track.getBoundingClientRect().top / distance)) : 0;
      setProgress(next);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const observer = new ResizeObserver(schedule);
    observer.observe(track);
    observer.observe(stage);
    measure();
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div data-journey-hero className="journey-intro">
      <div className="journey-intro-copy">
        <div className="journey-welcome" hidden={showDivision}>
        <h1 id="journey-heading" className="journey-intro-title">
          <span className="sr-only">{site.name}. </span>
          One team.<br />Every{' '}<br /><span className="journey-intro-accent">next step.</span>
        </h1>
        <p className="journey-intro-description">{site.positioning}</p>
        <div className="journey-intro-actions">
          <Link href="/contact" className="btn journey-intro-primary">Tell us what you need <ArrowIcon width={18} height={18} /></Link>
          <Link href="#divisions-heading" className="journey-intro-link">Explore our divisions <ArrowIcon width={17} height={17} /></Link>
        </div>
        <Link href="/services/permanent-lighting" className="journey-lighting-link">
          <span aria-hidden className="journey-lighting-dot" />
          Permanent outdoor lighting
          <ArrowIcon width={16} height={16} />
        </Link>
        </div>
        {showDivision && current && <article key={current.slug} className="journey-division-panel"
          style={themeVars(current.theme)} aria-labelledby={`hero-division-${current.slug}`}>
          <div className="journey-division-meta">
            {Mark && <Mark width={24} height={24} />}
            <span aria-label={`Division ${active + 1} of ${picturedDivisions.length}`}>
              {String(active + 1).padStart(2, '0')} / {String(picturedDivisions.length).padStart(2, '0')}
            </span>
          </div>
          <h2 id={`hero-division-${current.slug}`} className="journey-division-title">{current.name}</h2>
          <p className="journey-division-tagline">{current.tagline}</p>
          <p className="journey-division-summary">{current.summary}</p>
          <ul className="journey-division-highlights">
            {current.highlights.slice(0, 2).map((highlight) => <li key={highlight}>{highlight}</li>)}
          </ul>
          <Link className="journey-division-action" href={divisionPath(current.slug)}>
            Explore {current.shortName} <ArrowIcon width={18} height={18} />
          </Link>
        </article>}
      </div>
      <div className="journey-intro-gallery">
        <LiquidGlassCirclePlayer images={photos} label="Find your next step" presentation="browse"
          autoPlay={false} scrollProgress={galleryProgress} showControls={false} />
        {!showDivision && current && <Link className="journey-gallery-link" href={divisionPath(current.slug)}>
          Explore {current.shortName} <ArrowIcon width={16} height={16} />
        </Link>}
        <p className="journey-gallery-hint">Scroll to explore our divisions.</p>
      </div>
      <div className="journey-intro-footer">
        <p>Serving the {site.serviceArea.join(' and the ')}.</p>
        <a href="#divisions-heading" className="journey-intro-scroll">Discover what we do <ArrowIcon aria-hidden width={18} height={18} className="rotate-90" /></a>
      </div>
    </div>
  );
}
