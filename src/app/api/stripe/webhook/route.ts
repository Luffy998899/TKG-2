import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { updateQuotation, quoteTotals } from '@/lib/quotations';

export const runtime = 'nodejs';
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return new NextResponse('Not configured', { status: 503 });
  const raw = await request.text();
  if (raw.length > 1_000_000) return new NextResponse('Too large', { status: 413 });
  const parts = (request.headers.get('stripe-signature') ?? '').split(',').map((part) => part.split('='));
  const timestamp = parts.find(([key]) => key === 't')?.[1];
  const expected = createHmac('sha256', secret).update(`${timestamp}.${raw}`).digest('hex');
  const authentic = timestamp && Math.abs(Date.now() / 1000 - Number(timestamp)) <= 300 && parts.some(([key, value]) => key === 'v1' && /^[a-f0-9]{64}$/.test(value) && timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(value, 'hex')));
  if (!authentic) return new NextResponse('Invalid signature', { status: 400 });
  try {
    const event = z.object({ id: z.string(), type: z.string(), data: z.object({ object: z.record(z.unknown()) }) }).parse(JSON.parse(raw));
    if (!['checkout.session.completed', 'checkout.session.async_payment_succeeded'].includes(event.type)) return NextResponse.json({ received: true });
    const session = event.data.object;
    const metadata = session.metadata as Record<string, string> | undefined;
    if (!metadata?.quotation_id || session.payment_status !== 'paid') return NextResponse.json({ received: true });
    await updateQuotation(metadata.quotation_id, (quote) => {
      if (quote.status === 'paid' && quote.stripeSessionId === session.id) return;
      if (quote.status !== 'accepted' || quote.stripeSessionId !== session.id || String(quote.version) !== metadata.version || quote.selectedPackage === undefined) throw new Error('Payment does not match the accepted quotation.');
      const total = quoteTotals(quote.packages[quote.selectedPackage], quote.taxBps, quote.depositBps);
      if (session.currency !== 'cad' || session.amount_total !== total.deposit) throw new Error('Deposit amount mismatch.');
      quote.status = 'paid'; quote.paidAt = new Date().toISOString(); quote.stripeEventId = event.id;
    });
    return NextResponse.json({ received: true });
  } catch (error) { console.error('[stripe] webhook processing failed', error instanceof Error ? error.message : 'Invalid event'); return new NextResponse('Could not process event', { status: 500 }); }
}
