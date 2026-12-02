'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { RooflinePreview } from './RooflinePreview';
import type { Quotation, QuoteInput } from '@/lib/quotations';
import { money, quoteTotals } from '@/lib/quote-math';
import { divisions } from '@/config/divisions';

const blank = (): QuoteInput => ({ customerName: '', customerEmail: '', customerId: '', address: '', service: 'permanent-lighting', title: 'Your home, beautifully lit.', specifications: '', warranty: '', installation: '', expiresAt: new Date(Date.now() + 30 * 86400000).toISOString(), taxBps: 0, depositBps: 0, packages: [{ name: 'Your lighting package', discountCents: 0, items: [{ description: 'Roofline lighting and installation', quantity: 1, unit: 'ft', rateCents: 0 }] }], rooflines: [] });

export function QuotationEditor({ initial }: { initial?: Quotation }) {
  const [record, setRecord] = useState(initial);
  const [values, setValues] = useState<QuoteInput>(initial ?? blank);
  const [photo, setPhoto] = useState<File>();
  const [preview, setPreview] = useState(initial?.photo ? `/api/admin/files/${initial.photo}` : '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [dirty, setDirty] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');
  const [customers, setCustomers] = useState<{ id: string; full_name: string; email: string | null; address: string | null; city: string | null }[]>([]);
  const [searchBusy, setSearchBusy] = useState(false);
  const locked = record?.status === 'accepted' || record?.status === 'paid';
  useEffect(() => { if (!photo) return; const url = URL.createObjectURL(photo); setPreview(url); return () => URL.revokeObjectURL(url); }, [photo]);
  const change = <K extends keyof QuoteInput>(key: K, value: QuoteInput[K]) => { setValues((old) => ({ ...old, [key]: value })); setDirty(true); };
  const save = async (action = 'save') => {
    setBusy(true); setMessage('');
    try {
      const body = new FormData();
      body.set('data', JSON.stringify({ quote: values, id: record?.id, version: record?.version })); body.set('action', action);
      if (photo && action === 'save') body.set('photo', photo);
      const response = await fetch('/api/admin/quotations', { method: 'POST', body });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'Could not save.');
      setRecord(result.quote); setValues(result.quote); setDirty(false); setPhoto(undefined);
      setPreview(result.quote.photo ? `/api/admin/files/${result.quote.photo}` : '');
      window.history.replaceState(null, '', `/admin/quotations/${result.quote.id}`);
      setMessage(action === 'publish' ? 'Quotation is ready. Copy the customer link below.' : action === 'revoke' ? 'Customer link revoked.' : 'Draft saved. Sharing a revised draft will use a new customer link.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save. Try again.'); }
    finally { setBusy(false); }
  };
  const updatePackage = (index: number, update: Partial<QuoteInput['packages'][number]>) => change('packages', values.packages.map((pack, i) => i === index ? { ...pack, ...update } : pack));
  return <div><div className="flex flex-wrap justify-between gap-4"><h1 className="display-2">{initial ? 'Edit quotation' : 'Create a quotation'}</h1><Link href="/admin/quotations" className="btn btn-ghost">All quotations</Link></div>
    <p className="mt-3 text-ink-soft">Customer details, lighting design and pricing in one place. All amounts are CAD.</p>
    {record ? <p className="mt-4 text-caption">Status: <strong className="capitalize">{record.status}</strong> · Version {record.version} · {record.viewCount} views{locked ? ' · Accepted pricing and scope are locked.' : ''}</p> : null}
    <form className="mt-8 space-y-10" onSubmit={(event) => { event.preventDefault(); void save(); }}>
      <fieldset disabled={busy || locked} className="space-y-8">
        <legend className="sr-only">Quotation details</legend>
        <div className="space-y-3"><label className="field-label block">Find an existing customer<input className="field-control mt-2" value={customerSearch} maxLength={100} onChange={(event) => setCustomerSearch(event.target.value)} placeholder="Search CRM customer name" /></label><button type="button" className="btn btn-ghost" disabled={searchBusy || customerSearch.trim().length < 2} onClick={async () => {
          setSearchBusy(true); setMessage('');
          try { const response = await fetch('/api/admin/customers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ q: customerSearch }) }); const data = await response.json(); if (!response.ok) throw new Error(data.error); setCustomers(data.customers); if (!data.customers.length) setMessage('No matching customers. Create a customer in the CRM or enter the quotation details below.'); }
          catch (error) { setMessage(error instanceof Error ? error.message : 'Could not search.'); } finally { setSearchBusy(false); }
        }}>{searchBusy ? 'Searching…' : 'Search customers'}</button><ul>{customers.map((customer) => <li key={customer.id}><button className="my-1 min-h-12 w-full rounded-lg border border-line p-3 text-left" type="button" onClick={() => { setValues((old) => ({ ...old, customerId: customer.id, customerName: customer.full_name, customerEmail: customer.email ?? '', address: [customer.address, customer.city].filter(Boolean).join(', ') })); setDirty(true); setCustomers([]); }}>{customer.full_name} · {customer.email ?? customer.city}</button></li>)}</ul></div>
        <div className="grid gap-5 sm:grid-cols-2">
          {([{ key: 'customerName', label: 'Customer name', required: true }, { key: 'customerEmail', label: 'Customer email', type: 'email', required: true }, { key: 'address', label: 'Property address', required: true }, { key: 'customerId', label: 'CRM customer ID (optional)' }, { key: 'title', label: 'Proposal title', required: true }] as const).map((field) => <label className="field-label" key={field.key}>{field.label}<input className="field-control mt-2" type={'type' in field ? field.type : 'text'} required={'required' in field && field.required} maxLength={field.key === 'address' ? 300 : 254} value={values[field.key]} onChange={(event) => change(field.key, event.target.value)} /></label>)}
          <label className="field-label">Service<select className="field-control mt-2" value={values.service} onChange={(event) => change('service', event.target.value)}>{divisions.map((division) => <option key={division.slug} value={division.slug}>{division.name}</option>)}</select></label>
          <label className="field-label">Expires on<input className="field-control mt-2" type="date" required value={values.expiresAt.slice(0, 10)} onChange={(event) => { if (event.target.value) change('expiresAt', `${event.target.value}T23:59:59.000Z`); }} /></label>
        </div>
        <a href="/crm/customers" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center font-medium underline">Find or create a CRM customer</a>
        <section><h2 className="display-3 mb-5">Design on their home</h2><RooflinePreview photo={preview} rooflines={values.rooflines} editable onPhoto={(file) => { if (file.size > 8 * 1024 * 1024) { setMessage('Choose a photograph under 8 MB.'); return; } setPhoto(file); change('rooflines', []); }} onChange={(lines) => change('rooflines', lines)} /></section>
        <section><h2 className="display-3">Packages & pricing</h2><p className="mt-3 text-caption text-ink-mute">Enter your actual rates, taxes and deposit rule. Zero tax or deposit means none is charged.</p>
          {values.packages.map((pack, index) => <div key={index} className="mt-6 space-y-4 border-t border-line pt-6">
            <label className="field-label">Package name<input className="field-control mt-2" required value={pack.name} onChange={(event) => updatePackage(index, { name: event.target.value })} /></label>
            {pack.items.map((item, i) => <div key={i} className="grid items-end gap-3 sm:grid-cols-[minmax(0,2fr)_1fr_1fr_1fr_auto]">
              <label className="field-label">Description<input className="field-control mt-2" required value={item.description} onChange={(event) => updatePackage(index, { items: pack.items.map((old, n) => n === i ? { ...old, description: event.target.value } : old) })} /></label>
              <label className="field-label">Quantity<input className="field-control mt-2" type="number" step="0.01" min="0.01" max="10000" required value={item.quantity} onChange={(event) => updatePackage(index, { items: pack.items.map((old, n) => n === i ? { ...old, quantity: Number(event.target.value) } : old) })} /></label>
              <label className="field-label">Unit<input className="field-control mt-2" value={item.unit} maxLength={25} onChange={(event) => updatePackage(index, { items: pack.items.map((old, n) => n === i ? { ...old, unit: event.target.value } : old) })} /></label>
              <label className="field-label">Rate ($)<input className="field-control mt-2" type="number" step="0.01" min="0" required value={item.rateCents / 100} onChange={(event) => updatePackage(index, { items: pack.items.map((old, n) => n === i ? { ...old, rateCents: Math.round(Number(event.target.value) * 100) } : old) })} /></label>
              <button type="button" className="btn btn-ghost" disabled={pack.items.length < 2} aria-label={`Remove item ${i + 1}`} onClick={() => updatePackage(index, { items: pack.items.filter((_, n) => n !== i) })}>Remove</button>
            </div>)}
            <div className="flex flex-wrap items-end gap-4"><button type="button" className="btn btn-ghost" disabled={pack.items.length >= 30} onClick={() => updatePackage(index, { items: [...pack.items, { description: '', quantity: 1, unit: '', rateCents: 0 }] })}>Add line item</button>
              <label className="field-label">Discount ($)<input className="field-control mt-2" type="number" min="0" step="0.01" value={pack.discountCents / 100} onChange={(event) => updatePackage(index, { discountCents: Math.round(Number(event.target.value) * 100) })} /></label>
              {values.packages.length > 1 ? <button type="button" className="btn btn-ghost" onClick={() => change('packages', values.packages.filter((_, n) => n !== index))}>Remove package</button> : null}
            </div>
            <p className="font-semibold">{(() => { try { const totals = quoteTotals(pack, values.taxBps, values.depositBps); return `Total ${money(totals.total)} · Deposit ${money(totals.deposit)}`; } catch { return 'Check discount and pricing.'; } })()}</p>
          </div>)}
          <button type="button" className="btn btn-ghost mt-5" disabled={values.packages.length >= 5} onClick={() => change('packages', [...values.packages, { name: 'Additional package', discountCents: 0, items: [{ description: '', quantity: 1, unit: '', rateCents: 0 }] }])}>Add package option</button>
          <div className="mt-5 grid gap-5 sm:grid-cols-2"><label className="field-label">Tax (%)<input className="field-control mt-2" type="number" min="0" max="100" step="0.01" required value={values.taxBps / 100} onChange={(event) => change('taxBps', Math.round(Number(event.target.value) * 100))} /></label><label className="field-label">Deposit (%)<input className="field-control mt-2" type="number" min="0" max="100" step="0.01" required value={values.depositBps / 100} onChange={(event) => change('depositBps', Math.round(Number(event.target.value) * 100))} /></label></div>
        </section>
        <section className="space-y-5"><h2 className="display-3">Put the details in writing</h2>{([{ key: 'specifications', label: 'Product specifications' }, { key: 'warranty', label: 'Warranty terms' }, { key: 'installation', label: 'Installation scope and exclusions' }] as const).map((field) => <label key={field.key} className="field-label block">{field.label}<textarea className="field-control mt-2" rows={4} maxLength={field.key === 'specifications' ? 8000 : 4000} value={values[field.key]} onChange={(event) => change(field.key, event.target.value)} /></label>)}</section>
      </fieldset>
      <div className="flex flex-wrap gap-3">{!locked ? <><button className="btn btn-primary" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save draft'}</button><button type="button" className="btn btn-ghost" disabled={busy || !record || dirty || record.status === 'sent'} onClick={() => void save('publish')}>Generate customer link</button>{record?.status === 'sent' ? <button className="btn btn-ghost" type="button" disabled={busy} onClick={() => void save('revoke')}>Revoke link</button> : null}</> : null}</div>
    </form>
    {message ? <p role="status" className="mt-5 rounded-xl bg-accent-soft p-4 text-ink">{message}</p> : null}
    {record && ['sent', 'accepted', 'paid'].includes(record.status) ? <div className="mt-6 rounded-xl border border-line p-5"><label className="field-label block">Customer link<input readOnly className="field-control mt-2" value={`${typeof window === 'undefined' ? '' : window.location.origin}/quotes/${record.token}`} /></label><div className="mt-4 flex flex-wrap gap-3"><button className="btn btn-ghost" type="button" onClick={async () => { try { await navigator.clipboard.writeText(`${window.location.origin}/quotes/${record.token}`); setMessage('Customer link copied.'); } catch { setMessage('Select the link above and copy it.'); } }}>Copy link</button><a className="btn btn-ghost" href={`/quotes/${record.token}`} target="_blank" rel="noreferrer">Open quotation</a></div></div> : null}
  </div>;
}
