'use client';

import { useEffect, useState } from 'react';
import { RooflinePreview } from './RooflinePreview';
import type { Point } from '@/lib/quotations';

export function LightingPlayground() {
  const [file, setFile] = useState<File>();
  const [photo, setPhoto] = useState('');
  const [lines, setLines] = useState<Point[][]>([]);
  useEffect(() => { if (!file) return; const url = URL.createObjectURL(file); setPhoto(url); return () => URL.revokeObjectURL(url); }, [file]);
  return <section id="colour-studio" className="border-t border-line bg-paper-sunk"><div className="shell py-section md:py-section-lg"><div className="mb-9 grid gap-6 md:grid-cols-2"><h2 className="display-2 max-w-[15ch]">See your home in a new light.</h2><div className="max-w-prose text-body-lg text-ink-soft"><p>Choose a photo, trace your roofline and try a colour. Warm white for everyday evenings. Something brighter for the celebrations.</p><p className="mt-4 text-caption">This studio keeps your photograph on your device. To request a quotation, send your details using the consultation form below.</p></div></div><RooflinePreview photo={photo} rooflines={lines} editable onChange={setLines} onPhoto={(value) => { setFile(value); setLines([]); }} /></div></section>;
}
