'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Quotation } from '@/lib/quotations';
import { money, quoteTotals } from '@/lib/quote-math';
import { RooflinePreview } from './RooflinePreview';

export type PublicQuote = Omit<Quotation, 'customerEmail' | 'customerId' | 'photo' | 'stripeSessionId' | 'stripeEventId'>;
export function CustomerQuotation({ quote, paymentsReady, hasPhoto }: { quote: PublicQuote; paymentsReady: boolean; hasPhoto: boolean }) {
  const router = useRouter();
  const [selected, setSelected] = useState(quote.selectedPackage ?? 0);
  const [name, setName] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const expired = new Date(quote.expiresAt).getTime() <= Date.now();
  const accepted = quote.status === 'accepted' || quote.status === 'paid';
  const effectivePackage = accepted ? (quote.selectedPackage ?? selected) : selected;
  const pack = quote.packages[effectivePackage];
  const totals = quoteTotals(pack, quote.taxBps, quote.depositBps);
  useEffect(() => { void fetch(`/api/quotes/${quote.token}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'view', version: quote.version }) }).catch(() => undefined); }, [quote.token, quote.version]);
  const accept = async () => {
    setBusy(true); setMessage('');
    try {
      const response = await fetch(`/api/quotes/${quote.token}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'accept', name, consent, package: selected, version: quote.version }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error);
      setMessage('Your quotation is accepted. Thank you.'); router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not accept. Please try again.'); }
    finally { setBusy(false); }
  };
  const pay = async () => {
    setBusy(true); setMessage('');
    try {
      const response = await fetch(`/api/quotes/${quote.token}/checkout`, { method: 'POST' });
      const result = await response.json(); if (!response.ok) throw new Error(result.error);
      window.location.assign(result.url);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not start payment.'); setBusy(false); }
  };
  return <div className="shell pb-20 pt-[calc(var(--header-h)+3rem)] md:pt-[calc(var(--header-h)+5rem)]">
    <header className="mb-10 max-w-3xl"><p className="text-body-lg text-ink-soft">Prepared for {quote.customerName}</p><h1 className="display-1 mt-3">{quote.title}</h1><p className="mt-5 text-body-lg text-ink-soft">{quote.address}</p><p className="mt-3 text-caption text-ink-mute">Quotation valid through {new Date(quote.expiresAt).toLocaleDateString('en-CA')} · CAD</p></header>
    <div className="grid items-start gap-12 xl:grid-cols-[minmax(0,1.5fr)_minmax(20rem,1fr)]">
      <div className="space-y-12">{hasPhoto ? <RooflinePreview photo={`/api/quotes/${quote.token}/photo`} rooflines={quote.rooflines} /> : null}
        {([{ title: 'Product specifications', value: quote.specifications }, { title: 'Warranty', value: quote.warranty }, { title: 'Installation & scope', value: quote.installation }] as const).map((section) => <section key={section.title} className="border-t border-line pt-7"><h2 className="display-3">{section.title}</h2><p className="mt-5 whitespace-pre-wrap text-body leading-relaxed text-ink-soft">{section.value}</p></section>)}
      </div>
      <section className="rounded-2xl border border-line bg-paper-raised p-6 md:p-8 xl:sticky xl:top-28"><h2 className="display-3">Your proposal</h2>
        <fieldset disabled={accepted || busy} className="mt-6"><legend className="field-label mb-3">Choose your package</legend>{quote.packages.map((option, index) => <label key={index} className="my-2 flex min-h-12 items-center gap-3 rounded-xl border border-line p-4"><input type="radio" name="package" checked={effectivePackage === index} onChange={() => setSelected(index)} /><span>{option.name}</span></label>)}</fieldset>
        <dl className="mt-6 space-y-4 text-caption">{pack.items.map((item, i) => <div key={i} className="flex justify-between gap-5"><dt>{item.description}<span className="mt-1 block text-ink-mute">{item.quantity} {item.unit} × {money(item.rateCents)}</span></dt><dd className="shrink-0 tabular-nums">{money(Math.round(item.quantity * item.rateCents))}</dd></div>)}
          {totals.discount > 0 ? <div className="flex justify-between"><dt>Discount</dt><dd>−{money(totals.discount)}</dd></div> : null}<div className="flex justify-between border-t border-line pt-4"><dt>Tax ({quote.taxBps / 100}%)</dt><dd>{money(totals.tax)}</dd></div><div className="flex justify-between font-display text-2xl font-semibold"><dt>Total</dt><dd>{money(totals.total)}</dd></div><div className="flex justify-between"><dt>Deposit ({quote.depositBps / 100}%)</dt><dd>{money(totals.deposit)}</dd></div></dl>
        {quote.status === 'paid' ? <p role="status" className="mt-6 rounded-xl bg-accent-soft p-5 font-semibold">Deposit received. We’ll be in touch about the next steps.</p> : accepted ? <div className="mt-6"><p className="font-semibold">Accepted by {quote.acceptedName}.</p>{totals.deposit >= 50 ? <><button className="btn btn-primary mt-5 w-full" disabled={busy || !paymentsReady} onClick={() => void pay()}>{busy ? 'Opening secure checkout…' : `Pay ${money(totals.deposit)} deposit`}</button>{!paymentsReady ? <p className="mt-3 text-caption">We’ll contact you to arrange the deposit. Online payment is not available yet.</p> : <p className="mt-3 text-caption text-ink-mute">Secure payment through Stripe. Your deposit is confirmed after payment verification.</p>}</> : <p className="mt-3 text-caption">No online deposit is due. We’ll contact you about scheduling.</p>}</div> : expired ? <p role="status" className="mt-6">This quotation has expired. Contact TKG for an updated proposal.</p> : <form className="mt-7 space-y-4" onSubmit={(event) => { event.preventDefault(); void accept(); }}><label className="field-label block">Your full name<input className="field-control mt-2" value={name} required minLength={2} maxLength={200} autoComplete="name" onChange={(event) => setName(event.target.value)} /></label><label className="flex items-start gap-3 text-caption"><input type="checkbox" required checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 h-5 w-5 shrink-0" /><span>I accept this package, its price, installation scope and warranty terms. Deposit: {money(totals.deposit)}.</span></label><button className="btn btn-primary w-full" disabled={busy} type="submit">{busy ? 'Accepting…' : 'Accept quotation'}</button></form>}
        {message ? <p role="status" className="mt-5 text-caption">{message}</p> : null}
      </section>
    </div>
  </div>;
}
