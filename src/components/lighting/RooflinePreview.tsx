'use client';

import { useState } from 'react';
import type { Point } from '@/lib/quotations';

const scenes = [
  { name: 'Warm white', colours: ['#ffe1a1'] }, { name: 'Christmas', colours: ['#f64e4e', '#48e288', '#fff8e9'] },
  { name: 'Diwali', colours: ['#ffbb45', '#ff66cc', '#9e85ff'] }, { name: 'Canada Day', colours: ['#ff4e4e', '#ffffff'] },
  { name: 'Blue', colours: ['#5ab9ff'] }, { name: 'Lights off', colours: [] },
];

export function RooflinePreview({ photo, rooflines, editable = false, onChange, onPhoto }: {
  photo?: string; rooflines: Point[][]; editable?: boolean; onChange?: (lines: Point[][]) => void; onPhoto?: (file: File) => void;
}) {
  const [scene, setScene] = useState(0);
  const [custom, setCustom] = useState('');
  const [brightness, setBrightness] = useState(80);
  const [before, setBefore] = useState(false);
  const [comparison, setComparison] = useState(100);
  const [drawingMode, setDrawingMode] = useState<'segments' | 'connected'>('segments');
  const [newLine, setNewLine] = useState(true);
  const [selectedPoint, setSelectedPoint] = useState<[number, number] | null>(null);
  const [positionMessage, setPositionMessage] = useState('');
  const colours = custom ? [custom] : scenes[scene].colours;
  const add = (point: Point) => {
    const copy = rooflines.map((line) => [...line]);
    if (!copy.length || newLine || (drawingMode === 'segments' && copy[copy.length - 1].length >= 2)) { copy.push([point]); setNewLine(false); }
    else copy[copy.length - 1].push(point);
    onChange?.(copy);
  };
  return <div className="lighting-preview">
    {editable && onPhoto ? <label className="field-label mb-4 block">House photograph<input className="field-control mt-2" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { const file = event.target.files?.[0]; if (file) { setNewLine(true); setSelectedPoint(null); onPhoto(file); } }} /></label> : null}
    {editable ? <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Roofline drawing mode">
      <button type="button" className="btn btn-ghost" aria-pressed={drawingMode === 'segments'} onClick={() => { setDrawingMode('segments'); setNewLine(true); }}>Separate segments</button>
      <button type="button" className="btn btn-ghost" aria-pressed={drawingMode === 'connected'} onClick={() => { setDrawingMode('connected'); setNewLine(true); }}>Connected roofline</button>
    </div> : null}
    <div className="relative overflow-hidden rounded-2xl bg-night">
      {photo ? <>
        {/* The photograph stays intact; only the marked lights change colour. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt="House photograph used for this lighting design" className="block h-auto w-full" />
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-label={editable ? 'Roofline drawing surface. Use the keyboard controls below as an alternative.' : 'Lighting design overlay'} className="absolute inset-0 h-full w-full" style={{ cursor: editable ? 'crosshair' : undefined, clipPath: editable ? undefined : `inset(0 ${100 - comparison}% 0 0)` }} onClick={editable ? (event) => {
          const rect = event.currentTarget.getBoundingClientRect();
          add({ x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)), y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)) });
        } : undefined}>
          {rooflines.map((line, lineIndex) => <g key={lineIndex}>
            {editable ? <polyline points={line.map((point) => `${point.x * 1000},${point.y * 1000}`).join(' ')} fill="none" stroke="#ffffff" strokeWidth={2} strokeDasharray="5 5" /> : null}
            {!before && colours.length > 0 ? line.slice(1).flatMap((point, index) => {
              const start = line[index];
              const count = Math.max(2, Math.ceil(Math.hypot(point.x - start.x, point.y - start.y) * 65));
              return Array.from({ length: count }, (_, bulb) => {
                const t = bulb / count;
                const colour = colours[(bulb + index) % colours.length];
                const cx = (start.x + (point.x - start.x) * t) * 1000;
                const cy = (start.y + (point.y - start.y) * t) * 1000;
                return <g key={`${index}-${bulb}`} opacity={brightness / 100}><circle cx={cx} cy={cy} r={10} fill={colour} opacity={0.12} /><circle cx={cx} cy={cy} r={4} fill={colour} /></g>;
              });
            }) : null}
            {editable ? line.map((point, index) => <circle key={index} cx={point.x * 1000} cy={point.y * 1000} r={5} fill="#ffffff" />) : null}
          </g>)}
        </svg>
      </> : <div className="flex min-h-64 items-center justify-center p-8 text-center text-paper"><p>{editable ? 'Choose a clear house photograph, then mark the rooflines.' : 'Your lighting design photograph will appear here.'}</p></div>}
    </div>
    {editable ? <div className="mt-3 space-y-3">
      <p className="text-caption" role="status">{drawingMode === 'segments' ? (!newLine && rooflines[rooflines.length - 1]?.length === 1 ? 'Tap the end of this segment. The next tap will start a separate segment.' : 'Tap a start point, then an end point. Each pair makes a separate segment — no unwanted connections.') : 'Tap each corner to extend this roofline. Choose Finish line before marking another roof section.'}</p>
      <div className="flex flex-wrap gap-2">
        <button className="btn btn-ghost" type="button" disabled={!photo || !rooflines.length || newLine} onClick={() => setNewLine(true)}>Finish line</button>
        <button className="btn btn-ghost" type="button" disabled={!rooflines.length} onClick={() => { const copy = rooflines.map((line) => [...line]); copy[copy.length - 1].pop(); onChange?.(copy.filter((line) => line.length)); setNewLine(false); setSelectedPoint(null); }}>Undo point</button>
        <button className="btn btn-ghost" type="button" disabled={!photo} onClick={() => add({ x: 0.5, y: 0.5 })}>Add point at centre</button>
        <button className="btn btn-ghost" type="button" disabled={!rooflines.length} onClick={() => { onChange?.([]); setNewLine(true); setSelectedPoint(null); }}>Clear rooflines</button>
      </div>
      <details><summary className="cursor-pointer py-3 font-medium">Adjust points with keyboard</summary>
        {rooflines.map((line, i) => <div key={i} className="my-3 flex flex-wrap gap-2">{line.map((point, j) => <button type="button" key={j} aria-pressed={selectedPoint?.[0] === i && selectedPoint?.[1] === j} className="min-h-11 rounded-lg border border-line px-3" onClick={() => setSelectedPoint([i, j])} onKeyDown={(event) => {
          if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
          event.preventDefault();
          const copy = rooflines.map((points) => points.map((p) => ({ ...p })));
          copy[i][j].x = Math.max(0, Math.min(1, point.x + (event.key === 'ArrowLeft' ? -0.005 : event.key === 'ArrowRight' ? 0.005 : 0)));
          copy[i][j].y = Math.max(0, Math.min(1, point.y + (event.key === 'ArrowUp' ? -0.005 : event.key === 'ArrowDown' ? 0.005 : 0)));
          setPositionMessage(`Line ${i + 1}, point ${j + 1}: ${Math.round(copy[i][j].x * 100)}% from left, ${Math.round(copy[i][j].y * 100)}% from top.`);
          onChange?.(copy);
        }}>Line {i + 1}, point {j + 1}: {Math.round(point.x * 100)}%, {Math.round(point.y * 100)}%</button>)}</div>)}
        <p className="text-caption">Focus a point and use arrow keys to move it.</p>
        <p className="sr-only" role="status" aria-live="polite">{positionMessage}</p>
      </details>
    </div> : null}
    <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Lighting scenes">
      {scenes.map((preset, index) => <button key={preset.name} type="button" aria-pressed={!custom && scene === index} className={`min-h-11 rounded-full border px-4 text-caption ${!custom && scene === index ? 'border-ink bg-ink text-paper' : 'border-line bg-paper text-ink'}`} onClick={() => { setScene(index); setCustom(''); }}>{preset.name}</button>)}
    </div>
    <div className="mt-5 flex flex-wrap items-center gap-6">
      {!editable ? <label className="flex min-h-11 items-center gap-3 text-caption">Before / after<input type="range" min={0} max={100} value={comparison} onChange={(event) => setComparison(Number(event.target.value))} /></label> : null}
      <label className="flex min-h-11 items-center gap-3 text-caption">Custom colour<input type="color" value={custom || '#ffe1a1'} onChange={(event) => setCustom(event.target.value)} className="h-11 w-12" /></label>
      <label className="flex min-h-11 items-center gap-3 text-caption">Brightness<input type="range" min={10} max={100} value={brightness} onChange={(event) => setBrightness(Number(event.target.value))} /></label>
      <button type="button" className="btn btn-ghost" aria-pressed={before} onClick={() => setBefore((value) => !value)}>{before ? 'Show lights' : 'Show before'}</button>
    </div>
    <p className="mt-3 text-caption text-ink-mute">Design preview only. Actual brightness, spacing and colours depend on the installed product and your property.</p>
  </div>;
}
