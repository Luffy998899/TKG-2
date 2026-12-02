import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/current';
import { userDb } from '@/lib/auth/session';
import { PageHeader } from '@/components/app-shell/page-header';
import { BASE_PATH } from '@/lib/base-path';

const schema = z.object({ full_name: z.string().trim().min(2).max(200), email: z.union([z.literal(''), z.email()]).transform((value) => value || null), phone_raw: z.string().trim().max(40), address: z.string().trim().max(300), city: z.string().trim().max(100), notes: z.string().trim().max(5000) });

async function createCustomer(form: FormData) {
  'use server';
  const who = await requireAdmin();
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) redirect('/customers/new?error=details');
  const db = await userDb();
  const values = { ...parsed.data, email: parsed.data.email?.toLowerCase() ?? null, created_by: who.id };
  const { data, error } = await db.from('customers').insert(values).select('id').single();
  if (error || !data) redirect('/customers/new?error=save');
  revalidatePath('/customers');
  redirect(`/customers/${data.id}`);
}

export default async function NewCustomerPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  await requireAdmin();
  const { error } = await searchParams;
  return <><PageHeader title="New customer" description="Create a customer account without creating a sales lead." />
    {error ? <p role="alert" className="my-4 text-danger">{error === 'save' ? 'Could not save this customer. Please try again.' : 'Enter a name and check the email and field lengths.'}</p> : null}
    <form action={createCustomer} className="mt-6 grid max-w-2xl gap-5">
      {([{ name: 'full_name', label: 'Full name', required: true, max: 200 }, { name: 'email', label: 'Email', type: 'email', max: 254 }, { name: 'phone_raw', label: 'Phone', type: 'tel', max: 40 }, { name: 'address', label: 'Address', max: 300 }, { name: 'city', label: 'City', max: 100 }] as const).map((field) => <label key={field.name} className="grid gap-2 text-sm font-medium">{field.label}<input name={field.name} type={'type' in field ? field.type : 'text'} required={'required' in field && field.required} maxLength={field.max} className="min-h-12 rounded-xl border border-line px-4 text-base" /></label>)}
      <label className="grid gap-2 text-sm font-medium">Notes<textarea name="notes" rows={4} maxLength={5000} className="rounded-xl border border-line p-4" /></label>
      <div className="flex items-center gap-5"><button type="submit" className="min-h-12 rounded-xl bg-ink px-5 font-semibold text-paper-raised">Create customer</button><a href={`${BASE_PATH}/customers`}>Cancel</a></div>
    </form></>;
}
