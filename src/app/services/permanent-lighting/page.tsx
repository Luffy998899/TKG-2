import type { Metadata } from 'next';
import Image from 'next/image';
import { lightingDivision } from '@/config/lighting';
import { pageMetadata, serializeJsonLd } from '@/lib/seo';
import { serviceJsonLd, breadcrumbJsonLd, faqJsonLd } from '@/lib/jsonld';
import { LightingHero } from '@/components/lighting/LightingHero';
import { LightingProjects } from '@/components/lighting/LightingProjects';
import { LightingPlayground } from '@/components/lighting/LightingPlayground';
import { InquiryForm } from '@/components/form/InquiryForm';
import { FaqAccordion } from '@/components/security/FaqAccordion';
import { themeVars } from '@/config/theme';
import { ServiceAdvice } from '@/components/ServiceAdvice';
import './lighting.css';

export const metadata: Metadata = pageMetadata(lightingDivision.seo.title, lightingDivision.seo.description, '/services/permanent-lighting');
export default function LightingPage() {
  return <div className="lighting-page" style={themeVars(lightingDivision.theme)}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(serviceJsonLd('permanent-lighting')) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'Permanent Outdoor Lighting', path: '/services/permanent-lighting' }])) }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd(lightingDivision.faqs!)) }} />
    <LightingHero />
    <section className="shell lighting-services">
      <div className="lighting-section-heading"><h2>Good evenings<br />start outside.</h2><p>Give your rooflines, entrance and exterior accents their own lighting design. Start with the look you love. We’ll plan it around your property.</p></div>
      <dl>{lightingDivision.services.map((service) => <div key={service.title}><dt>{service.title}</dt><dd>{service.body}</dd></div>)}</dl>
    </section>
    <LightingProjects />
    <section className="shell lighting-details">
      <div className="lighting-section-heading"><h2>It&apos;s in the details.</h2><p>See how white lighting follows the peaks and eaves, bringing the shape of the home into focus after dark.</p></div>
      <div>
        <div className="lighting-night-details">
          <figure><div className="lighting-white-detail"><Image src="/media/lighting/white-roofline.webp" alt="White lighting tracing the peaks and eaves of a brick and stone house at night" fill sizes="(min-width: 1280px) 1216px, 100vw" className="object-contain" /></div><figcaption>A clean outline after dark.</figcaption></figure>
          <div className="lighting-detail-copy"><h3>Designed around<br />your architecture.</h3><p>The gables. The garage. The entrance. Tell us which parts of your home you’d like to highlight, and we’ll set out the lighting design and installation scope in your proposal.</p></div>
        </div>
      </div>
    </section>
    <LightingPlayground />
    <section className="shell lighting-process"><div className="lighting-section-heading"><h2>From your photo<br />to your proposal.</h2><p>A clear plan before installation. Your selected product, installation scope, warranty terms and pricing, all set out in writing.</p></div><ol>{lightingDivision.process!.map((step, i) => <li key={step.title}><span className="lighting-step">Step {i + 1}</span><div><h3>{step.title}</h3><p>{step.body}</p></div></li>)}</ol></section>
    <section className="lighting-region"><div className="shell lighting-section-heading"><h2>A brighter welcome.<br />Closer to home.</h2><div><p>Serving the Lower Mainland and the Fraser Valley.</p><p>Share your property address and the lighting you have in mind. We’ll confirm installation availability and prepare your next steps.</p></div></div></section>
    <section className="shell py-section md:py-section-lg"><h2 className="display-2 mb-9">Good questions. Clear answers.</h2><FaqAccordion faqs={lightingDivision.faqs!} /></section>
    <ServiceAdvice division="permanent-lighting" />
    <section id="lighting-consultation" className="shell scroll-mt-24 pb-section md:pb-section-lg"><InquiryForm form={lightingDivision.form} source="division:permanent-lighting" /></section>
  </div>;
}
