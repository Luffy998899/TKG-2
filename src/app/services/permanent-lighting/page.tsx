import type { Metadata } from 'next';
import { lightingDivision } from '@/config/lighting';
import { pageMetadata, serializeJsonLd } from '@/lib/seo';
import { serviceJsonLd, breadcrumbJsonLd, faqJsonLd } from '@/lib/jsonld';
import { LightingHero } from '@/components/lighting/LightingHero';
import { LightingPlayground } from '@/components/lighting/LightingPlayground';
import { InquiryForm } from '@/components/form/InquiryForm';
import { FaqAccordion } from '@/components/security/FaqAccordion';
import { themeVars } from '@/config/theme';
import { ServiceAdvice } from '@/components/ServiceAdvice';

export const metadata: Metadata = pageMetadata(lightingDivision.seo.title, lightingDivision.seo.description, '/services/permanent-lighting');
export default function LightingPage() {
  return <div style={themeVars(lightingDivision.theme)}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(serviceJsonLd('permanent-lighting')) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Permanent Outdoor Lighting', path: '/services/permanent-lighting' }])) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd(lightingDivision.faqs!)) }} />
    <LightingHero />
    <section className="shell py-section md:py-section-lg"><div className="grid gap-9 md:grid-cols-2"><h2 className="display-2 max-w-[17ch]">From everyday warm white to Christmas nights.</h2><p className="max-w-prose text-body-lg text-ink-soft">Give your rooflines, entrance and exterior accents their own lighting design. TKG Ventures prepares a proposal for your property, with your product, installation scope, warranty and pricing clearly set out.</p></div><dl className="mt-12 divide-y divide-line">{lightingDivision.services.map((service) => <div key={service.title} className="grid gap-3 py-7 md:grid-cols-2"><dt className="font-display text-2xl font-semibold">{service.title}</dt><dd className="text-body text-ink-soft">{service.body}</dd></div>)}</dl></section>
    <LightingPlayground />
    <section className="shell py-section md:py-section-lg"><h2 className="display-2">From a photo to a personal proposal.</h2><ol className="mt-10 grid gap-8 md:grid-cols-2">{lightingDivision.process!.map((step, i) => <li key={step.title} className="border-t border-line pt-6"><p className="text-caption text-ink-mute">Step {i + 1}</p><h3 className="mt-3 font-display text-2xl font-semibold">{step.title}</h3><p className="mt-4 max-w-prose text-body text-ink-soft">{step.body}</p></li>)}</ol></section>
    <section className="border-y border-line bg-paper-sunk"><div className="shell grid gap-8 py-section md:grid-cols-2"><h2 className="display-2">Lighting across the Lower Mainland and Fraser Valley.</h2><p className="text-body-lg text-ink-soft">Looking for permanent outdoor lighting or Christmas lights near you? Tell us your property address and the lighting you have in mind. We’ll confirm installation availability and prepare your next steps.</p></div></section>
    <section className="shell py-section md:py-section-lg"><h2 className="display-2 mb-9">Good questions. Clear answers.</h2><FaqAccordion faqs={lightingDivision.faqs!} /></section>
    <ServiceAdvice division="permanent-lighting" />
    <section id="lighting-consultation" className="shell scroll-mt-24 pb-section md:pb-section-lg"><InquiryForm form={lightingDivision.form} source="division:permanent-lighting" /></section>
  </div>;
}
