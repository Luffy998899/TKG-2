import Link from 'next/link';
import Image from 'next/image';
import { readRecords } from '@/lib/store';

export async function LightingHero({ home = false }: { home?: boolean }) {
  const media = await readRecords<{ photo?: string }>('lighting-media.json', {});
  return <section data-header-dark className="on-night relative overflow-hidden bg-night">
    {media.photo ? <><Image src={`/api/lighting/photo?v=${media.photo}`} alt="Permanent lighting installation supplied by TKG Ventures" fill priority sizes="100vw" className="object-cover" /><div className="absolute inset-0 bg-night/65" aria-hidden /></> : null}
    <div className="shell relative grid min-h-[85svh] items-end gap-10 pb-32 pt-[calc(var(--header-h)+4rem)] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:pb-24">
      <div><h1 className="max-w-[12ch] font-display text-[clamp(3rem,8vw,6rem)] font-semibold leading-[0.98] tracking-[-0.035em]">One home.<br />Every occasion.</h1><p className="mt-8 max-w-[36ch] text-body-lg text-paper/90">Permanent outdoor lighting. Christmas colours. A design made for your home.</p><div className="mt-8 flex flex-wrap gap-3"><Link href={home ? '/services/permanent-lighting#lighting-consultation' : '#lighting-consultation'} className="btn btn-primary">Get my lighting design</Link><Link href={home ? '/services/permanent-lighting#colour-studio' : '#colour-studio'} className="btn btn-ghost">Try the colours</Link></div></div>
      <div className="max-w-md border-t border-paper/30 pt-6 lg:mb-3"><p className="font-display text-2xl font-medium">Beautiful evenings begin at home.</p><p className="mt-5 text-body text-paper/85">Explore your rooflines, compare packages and review your personal quotation. Every detail in writing before you decide.</p><p className="mt-8 text-caption text-paper/90">Serving the Lower Mainland and the Fraser Valley.</p>{home ? <Link href="/services/permanent-lighting" className="mt-5 inline-flex min-h-11 items-center font-medium underline underline-offset-4">Explore TKG lighting</Link> : null}</div>
    </div>
  </section>;
}
