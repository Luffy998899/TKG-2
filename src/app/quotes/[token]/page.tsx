import { notFound } from 'next/navigation';
import { publicQuotation } from '@/lib/quotations';
import { CustomerQuotation } from '@/components/lighting/CustomerQuotation';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Your TKG quotation', robots: { index: false, follow: false }, referrer: 'same-origin' };
export default async function QuotationPage({ params }: { params: { token: string } }) {
  const quote = await publicQuotation(params.token);
  if (!quote) notFound();
  const { customerEmail: _email, customerId: _customerId, photo: _photo, stripeSessionId: _session, stripeEventId: _event, ...publicQuote } = quote;
  return <CustomerQuotation quote={publicQuote} hasPhoto={Boolean(quote.photo)} paymentsReady={Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET)} />;
}
