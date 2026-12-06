import Link from 'next/link';
import Image from 'next/image';
import { readRecords } from '@/lib/store';

// Licensed inspiration photography; never presented as TKG installations.
const warmPhoto = 'https://images.unsplash.com/photo-1733087158483-8f14e91b6ded?auto=format&fit=crop&w=1600&q=85';
const colourPhoto = 'https://images.unsplash.com/photo-1733436134041-c0bed1cd888c?auto=format&fit=crop&w=900&q=85';

export async function LightingHero({ home = false }: { home?: boolean }) {
  const media = await readRecords<{ photo?: string }>('lighting-media.json', {});
  const consultation = home ? '/services/permanent-lighting#lighting-consultation' : '#lighting-consultation';
  const studio = home ? '/services/permanent-lighting#colour-studio' : '#colour-studio';
  return <section data-header-dark className="lighting-hero on-night relative overflow-hidden bg-night">
    <div className="shell relative pb-14 pt-[calc(var(--header-h)+2.5rem)] lg:pb-20 lg:pt-[calc(var(--header-h)+4rem)]">
      <div className="grid items-center gap-9 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
        <div>
          <p className="mb-5 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.18em] text-[#e9d2ad]"><span className="lighting-spectrum h-1 w-10 rounded-full" aria-hidden />TKG Outdoor Lighting</p>
          <h1 className="max-w-[12ch] font-display text-[clamp(2.9rem,6vw,5.75rem)] font-semibold leading-[1.02] tracking-[-0.04em]">One home.<br />Every <span className="lighting-hero-word">occasion.</span></h1>
          <p className="mt-6 max-w-[36ch] text-body-lg text-paper/85">Warm white for the everyday. A little colour for everything worth celebrating.</p>
          <p className="mt-4 max-w-[40ch] text-body text-paper/70">Permanent outdoor and Christmas lighting, designed around your home.</p>
          <div className="mt-7 flex flex-wrap gap-3"><Link href={consultation} className="btn btn-primary">Get my lighting design <span aria-hidden>↗</span></Link><Link href={studio} className="btn btn-ghost">Try the colours</Link></div>
          <p className="mt-6 max-w-[38ch] text-caption text-paper/70">Serving the Lower Mainland and the Fraser Valley.</p>
        </div>
        <div className="min-w-0">
          <figure className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] border border-white/15 bg-night-soft shadow-2xl">
              <Image src={media.photo ? `/api/lighting/photo?v=${media.photo}` : warmPhoto} alt={media.photo ? 'Outdoor lighting installation supplied by TKG Ventures' : 'House exterior outlined with warm white holiday lights at night'} fill priority unoptimized={!media.photo} sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-5 pb-5 pt-16"><p className="font-display text-xl font-medium">Beautiful evenings begin at home.</p><p className="mt-1 text-xs text-white/75">Your rooflines. Your favourite colours.</p></div>
            </div>
            {!media.photo ? <figcaption className="mt-2 text-[11px] text-paper/60">Lighting inspiration · <a href="https://unsplash.com/photos/U7LlvLghqbw" target="_blank" rel="noreferrer" className="underline underline-offset-2">Phil Hearing / Unsplash</a></figcaption> : null}
          </figure>
          <div className="mt-4 grid grid-cols-[1fr_1.25fr] gap-3">
            <figure className="relative overflow-hidden rounded-2xl border border-white/15">
              <div className="relative min-h-36 h-full"><Image src={colourPhoto} alt="House exterior decorated with colourful holiday lights, shown as lighting inspiration" fill unoptimized sizes="(min-width: 1024px) 24vw, 42vw" className="object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" /></div>
              <figcaption className="absolute inset-x-0 bottom-0 p-3 text-[10px] leading-relaxed text-white/85">Colour inspiration · <a href="https://unsplash.com/photos/-FG6wI-hDO8" target="_blank" rel="noreferrer" className="underline">Nellie Adamyan / Unsplash</a></figcaption>
            </figure>
            <div className="rounded-2xl border border-white/15 bg-white/[0.04] p-4 md:p-5">
              <div className="mb-3 flex gap-2" aria-hidden>{['#ffe1a1', '#ef89a9', '#b7a0ff', '#77dacc', '#81bdff'].map((colour) => <span key={colour} className="h-3 w-3 rounded-full" style={{ backgroundColor: colour }} />)}</div>
              <p className="font-display text-lg font-medium">Find your evening mood.</p><Link href={studio} className="mt-2 inline-flex min-h-11 items-center gap-2 text-caption text-paper/80 underline underline-offset-4">Explore the colour studio <span aria-hidden>↗</span></Link>
            </div>
          </div>
        </div>
      </div>
      <p className="mt-10 border-t border-paper/15 pt-5 text-caption text-paper/70">A design for your property. Installation scope and pricing in writing.{home ? <> <Link href="/services/permanent-lighting" className="underline underline-offset-4">Explore TKG lighting</Link></> : null}</p>
    </div>
  </section>;
}
