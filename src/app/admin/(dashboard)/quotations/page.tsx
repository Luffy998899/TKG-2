import Link from 'next/link';
import { listQuotations, money, quoteTotals } from '@/lib/quotations';
import { requireAdmin } from '@/lib/admin-auth';

export default async function QuotationsPage() {
  requireAdmin();
  const all = await listQuotations();
  return <><div className="flex flex-wrap items-center justify-between gap-5"><h1 className="display-2">Quotations</h1><Link className="btn btn-primary" href="/admin/quotations/new">Create quotation</Link></div>
    <p className="mt-4 text-ink-soft">Prepare a design, enter pricing, then share a unique customer link.</p>
    <ul className="mt-8 divide-y divide-line rounded-2xl border border-line bg-paper-raised">{all.map((quote) => <li key={quote.id}><Link href={`/admin/quotations/${quote.id}`} className="block p-6 hover:bg-paper-sunk"><div className="flex flex-wrap justify-between gap-3"><strong>{quote.customerName} · {quote.title}</strong><span className="capitalize">{quote.status}</span></div><p className="mt-2 text-caption text-ink-mute">{money(quoteTotals(quote.packages[quote.selectedPackage ?? 0], quote.taxBps, quote.depositBps).total)} · {quote.viewCount} views{quote.viewedAt ? ` · Last viewed ${new Date(quote.viewedAt).toLocaleDateString('en-CA')}` : ''}</p></Link></li>)}{!all.length ? <li className="p-8">No quotations yet. Create your first customer design.</li> : null}</ul>
  </>;
}
