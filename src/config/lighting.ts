import type { Division } from '@/config/divisions';

export const lightingDivision: Division = {
  slug: 'permanent-lighting', name: 'Permanent Outdoor Lighting', shortName: 'Lighting',
  heading: 'Your home. Every occasion.', tagline: 'Permanent lighting, made for your home',
  summary: 'Permanent outdoor and Christmas lighting for homes and businesses. Serving the Lower Mainland and the Fraser Valley.',
  body: ['Plan your lighting with TKG Ventures. Share your house photo, choose the rooflines you want to light, and receive a personal proposal with the scope and price in writing.'],
  audience: ['home', 'business'], audienceLine: 'Outdoor lighting for everyday evenings and celebrations.',
  highlights: ['Personal lighting design', 'Installation scope in writing', 'A quotation for your property'],
  theme: { accent: '#795125', accentInk: '#68451E', accentSoft: '#F7EDDD', accentContrast: '#FFFFFF', accentBright: '#F3CC92', glow: '#DDAF70' },
  image: { src: '', alt: 'TKG Ventures permanent outdoor lighting' }, scene: { shape: 'arc' },
  services: [
    { title: 'Permanent outdoor lighting', body: 'A lighting design for your roofline, entrances and exterior accents.' },
    { title: 'Christmas and holiday lighting', body: 'Explore festive colours for Christmas, Diwali and other celebrations.' },
    { title: 'Business lighting', body: 'Request a design and installation quotation for your storefront or commercial property.' },
  ],
  process: [
    { title: 'Show us your property', body: 'Send a photograph and tell us which areas you want to light.' },
    { title: 'Explore your design', body: 'Review a roofline preview and try different colours.' },
    { title: 'Review your quotation', body: 'See measurements, packages, installation scope and warranty terms before accepting.' },
    { title: 'Arrange installation', body: 'Once you accept your quotation, our team will contact you to arrange the next steps. No website payment is required.' },
  ],
  faqs: [
    { question: 'Where do you install lighting?', answer: 'We serve the Lower Mainland and the Fraser Valley. Share your property address so we can confirm availability.' },
    { question: 'Can I see lighting on my own home?', answer: 'Yes. We can prepare a preview on your house photograph, with marked rooflines and interactive colours. The preview illustrates your design; actual light output depends on the installed product and your property.' },
    { question: 'What does my quotation include?', answer: 'Your proposal sets out the selected product, measured scope, installation details, warranty terms, price and deposit before you accept.' },
  ],
  form: {
    title: 'Let’s light your home.', intro: 'Tell us about your property. We’ll prepare the next steps for your lighting design.', submitLabel: 'Request my lighting design',
    fields: [
      { name: 'phone', label: 'Phone', type: 'tel', required: true, span: 'half', autoComplete: 'tel' },
      { name: 'address', label: 'Property address', type: 'address', required: true, span: 'half' },
      { name: 'service', label: 'Lighting for', type: 'select', required: true, options: [{ value: 'permanent', label: 'Permanent outdoor lighting' }, { value: 'christmas', label: 'Christmas / holiday lighting' }, { value: 'commercial', label: 'Business property' }] },
      { name: 'photos', label: 'House photos (optional)', type: 'file', multiple: true, maxFiles: 6, compressImages: true, accept: '.jpg,.jpeg,.png,.webp,.heic,.heif', help: 'A clear front view helps us plan the rooflines.' },
      { name: 'details', label: 'Tell us about your lighting', type: 'textarea', required: true, placeholder: 'Which rooflines or areas would you like to light?' },
    ],
  },
  seo: { title: 'Permanent & Christmas Lighting in BC', description: 'Permanent outdoor and Christmas lighting in the Lower Mainland and Fraser Valley. Explore a house lighting preview and request your TKG installation quote.' },
};
