'use client';

import { useEffect, useState } from 'react';
import { RooflinePreview } from './RooflinePreview';
import type { Point } from '@/lib/quotations';

export function LightingPlayground() {
  const [file, setFile] = useState<File>();
  const [photo, setPhoto] = useState('');
  const [lines, setLines] = useState<Point[][]>([]);
  useEffect(() => { if (!file) return; const url = URL.createObjectURL(file); setPhoto(url); return () => URL.revokeObjectURL(url); }, [file]);
  return <section id="colour-studio" className="lighting-studio scroll-mt-24"><div className="shell py-section md:py-section-lg"><div className="lighting-section-heading"><h2>Now imagine<br />your home.</h2><div><p>Upload a photo, mark the rooflines and explore the colours. Or send your details below and let our team prepare your design.</p><p className="mt-4 text-caption">This illustrative preview keeps your photograph on your device. Your quotation will confirm the selected product and installation details.</p></div></div><details className="lighting-studio-editor"><summary>Try the lighting on my home</summary><div className="pt-6"><RooflinePreview photo={photo} rooflines={lines} editable onChange={setLines} onPhoto={(value) => { setFile(value); setLines([]); }} /></div></details><a className="lighting-text-link" href="#lighting-consultation">Have TKG prepare my design <span aria-hidden="true">↗</span></a></div></section>;
}
