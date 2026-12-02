import Link from 'next/link';
import { requireStaff } from '@/lib/auth/current';
import { userDb } from '@/lib/auth/session';
import { PageHeader } from '@/components/app-shell/page-header';
import type { Customer } from '@/lib/customers/queries';

export const metadata = { title: 'Customers' };

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const who = await requireStaff();
  const { q = '' } = await searchParams;
  const db = await userDb();
  let query = db.from('customers').select('id, full_name, email, phone_raw, city, created_at').is('deleted_at', null).order('full_name').limit(200);
  if (q.trim()) query = query.ilike('full_name', `%${q.trim().slice(0, 100)}%`);
  const { data, error } = await query;
  return <>
    <div className="flex flex-wrap items-center justify-between gap-4">
      <PageHeader title="Customers" description={who.is_admin ? 'Customer accounts, separate from your sales leads.' : 'Customer accounts linked to your assigned work.'} />
      {who.is_admin ? <Link className="inline-flex min-h-12 items-center rounded-xl bg-ink px-5 font-semibold text-paper-raised" href="/customers/new">New customer</Link> : null}
    </div>
    <form className="my-6 flex gap-3"><label className="flex-1"><span className="sr-only">Customer name</span><input name="q" defaultValue={q} placeholder="Search customer name" maxLength={100} className="min-h-12 w-full rounded-xl border border-line px-4" /></label><button className="rounded-xl border border-line px-5" type="submit">Search</button></form>
    {error ? <p role="alert">Customer records could not be loaded. Please try again.</p> : <ul className="divide-y divide-line rounded-xl border border-line bg-paper-raised">
      {(data as Customer[] ?? []).map((customer) => <li key={customer.id}><Link href={`/customers/${customer.id}`} className="block p-5 hover:bg-paper-sunk"><strong>{customer.full_name}</strong><p className="mt-1 break-words text-sm text-ink-mute">{[customer.email, customer.phone_raw, customer.city].filter(Boolean).join(' · ')}</p></Link></li>)}
      {!data?.length ? <li className="p-6 text-ink-mute">No customers found.</li> : null}
    </ul>}
    <p className="mt-4 text-sm text-ink-mute">Showing up to 200 matching accounts. <Link href="/leads" className="underline">Go to Leads</Link> to manage sales opportunities.</p>
  </>;
}
