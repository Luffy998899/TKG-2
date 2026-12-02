import { NextResponse } from 'next/server';
import { publicQuotation, quoteTotals, type Quotation } from '@/lib/quotations';
import { changeRecords } from '@/lib/store';
import { site } from '@/config/site';

export const runtime = 'nodejs';
export async function POST(request: Request, { params }: { params: { token: string } }) {
  if (request.headers.get('origin') !== new URL(request.url).origin) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || !process.env.STRIPE_WEBHOOK_SECRET) return NextResponse.json({ error: 'Online deposit payment is not available yet. Please contact TKG to arrange your deposit.' }, { status: 503 });
  const found = await publicQuotation(params.token);
  if (!found) return NextResponse.json({ error: 'Quotation unavailable.' }, { status: 404 });
  try {
    const url = await changeRecords<Quotation[], string>('quotations.json', [], async (all) => {
      const quote = all.find((item) => item.id === found.id && item.token === params.token);
      if (!quote || quote.status !== 'accepted' || quote.selectedPackage === undefined) throw new Error('Accept this quotation before paying a deposit.');
      const totals = quoteTotals(quote.packages[quote.selectedPackage], quote.taxBps, quote.depositBps);
      if (totals.deposit < 50) throw new Error('No online deposit is due for this quotation.');
      const headers = { Authorization: `Bearer ${key}`, 'Content-Type': 'application/x-www-form-urlencoded' };
      if (quote.stripeSessionId) {
        const existing = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(quote.stripeSessionId)}`, { headers, signal: AbortSignal.timeout(8000) });
        if (!existing.ok) throw new Error('Could not confirm the existing payment session. Please try again.');
        const session = await existing.json();
        if (session.status === 'open' && session.url) return { value: all, result: session.url as string };
        if (session.payment_status === 'paid') throw new Error('Payment received. Confirmation is processing; refresh this quotation shortly.');
        // A new hour window gives expired sessions a distinct idempotency key.
      }
      const returnUrl = new URL(`/quotes/${quote.token}`, site.url).toString();
      const body = new URLSearchParams({ mode: 'payment', 'payment_method_types[0]': 'card', customer_email: quote.customerEmail, client_reference_id: quote.id, success_url: `${returnUrl}?payment=processing`, cancel_url: returnUrl, 'metadata[quotation_id]': quote.id, 'metadata[version]': String(quote.version), 'line_items[0][price_data][currency]': 'cad', 'line_items[0][price_data][unit_amount]': String(totals.deposit), 'line_items[0][price_data][product_data][name]': `Deposit · ${quote.title}`, 'line_items[0][quantity]': '1' });
      const response = await fetch('https://api.stripe.com/v1/checkout/sessions', { method: 'POST', headers: { ...headers, 'Idempotency-Key': `quote-${quote.id}-v${quote.version}-${quote.stripeSessionId ?? 'first'}` }, body, signal: AbortSignal.timeout(8000) });
      if (!response.ok) throw new Error('Payment service could not start checkout. Please try again.');
      const session = await response.json();
      if (typeof session.id !== 'string' || typeof session.url !== 'string' || new URL(session.url).hostname !== 'checkout.stripe.com') throw new Error('Invalid checkout response.');
      quote.stripeSessionId = session.id;
      return { value: all, result: session.url };
    });
    return NextResponse.json({ url });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not start checkout.' }, { status: 400 }); }
}
