'use client';

import { useState } from 'react';
import Image from 'next/image';

const scenes = [
  { name: 'Full colour', image: 'multicolour', colour: '#98c5f5', title: 'A little more colour. A completely different evening.', alt: 'House with blue, pink, turquoise and green lights following the rooflines', description: 'Colour across the gables, entrance and garage rooflines.' },
  { name: 'Celebration', image: 'celebration', colour: '#e9a5bc', title: 'Make the whole home part of the celebration.', alt: 'Wide view of a house with vibrant red, blue and multicolour exterior lighting', description: 'A wide view of the lighting across the front of the property.' },
  { name: 'Warm evening', image: 'warm-evening', colour: '#f0bd85', title: 'A warm welcome, all the way home.', alt: 'Home with warm amber roofline lights and a blue-lit entrance at night', description: 'Warm rooflines with a contrasting entrance accent.' },
  { name: 'Festive red', image: 'festive-red', colour: '#ed8f89', title: 'Give the season a colour of its own.', alt: 'Home with red and white lighting along the roof and blue accents around the front door', description: 'Red and white along the roof, with blue at the entrance.' },
];

export function LightingProjects() {
  const [selected, setSelected] = useState(0);
  const scene = scenes[selected];
  return <section id="lighting-projects" data-header-dark className="lighting-projects on-night scroll-mt-20">
    <div className="shell">
      <div className="lighting-section-heading"><h2>One home.<br /><span>More ways to shine.</span></h2><p>Explore the lighting in our installation photographs. From warm evening accents to colour that makes an occasion feel special.</p></div>
      <div className="lighting-scene-options" role="group" aria-label="Choose an installation photograph">{scenes.map((item, i) => <button type="button" key={item.name} aria-pressed={selected === i} aria-controls="lighting-scene-photo" onClick={() => setSelected(i)}><span style={{ backgroundColor: item.colour }} aria-hidden="true" />{item.name}</button>)}</div>
      <figure id="lighting-scene-photo" className="lighting-scene-figure">
        <div className="lighting-scene-image">{scenes.map((item, i) => <Image key={item.image} src={`/media/lighting/${item.image}.webp`} alt={item.alt} fill sizes="(min-width: 1280px) 1216px, 100vw" className={selected === i ? 'is-selected' : ''} aria-hidden={selected !== i} />)}</div>
        <figcaption aria-live="polite" aria-atomic="true"><h3>{scene.title}</h3><p>{scene.description}</p></figcaption>
      </figure>
      <p className="lighting-photo-note">Actual photographs, each showing its own lighting look. Your design and light output will depend on your property and selected product.</p>
    </div>
  </section>;
}
