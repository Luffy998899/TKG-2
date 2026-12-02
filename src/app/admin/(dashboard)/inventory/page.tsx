import Link from 'next/link';
import { requireAdmin } from '@/lib/admin-auth';
import { listVehicles } from '@/lib/quotations';
import { saveVehicle } from './actions';

export default async function InventoryPage({ searchParams }: { searchParams: { edit?: string; saved?: string; error?: string } }) {
  requireAdmin();
  const all = await listVehicles();
  const vehicle = all.find((item) => item.id === searchParams.edit);
  return <><h1 className="display-2">Vehicle inventory</h1><p className="mt-4 text-ink-soft">Add partner vehicles, upload a photo and update availability. Every listing names the selling dealership.</p>
    {searchParams.saved ? <p role="status" className="mt-4">Vehicle saved.</p> : null}{searchParams.error ? <p role="alert" className="mt-4 text-danger">Could not save. Check required fields, year and photo size, then try again.</p> : null}
    <form key={vehicle?.id ?? 'new'} action={saveVehicle} className="mt-8 space-y-5 rounded-2xl border border-line bg-paper-raised p-6"><h2 className="display-3">{vehicle ? 'Edit vehicle' : 'Add vehicle'}</h2><input type="hidden" name="id" value={vehicle?.id ?? ''} />
      <div className="grid gap-5 sm:grid-cols-2">{([{ name: 'title', label: 'Make, model & trim', max: 150 }, { name: 'year', label: 'Year', max: 4 }, { name: 'mileage', label: 'Mileage (include km)', max: 40 }, { name: 'price', label: 'Price (include currency)', max: 40 }, { name: 'bodyType', label: 'Body type', max: 50 }, { name: 'sellingDealership', label: 'Selling dealership', max: 150 }] as const).map((field) => <label key={field.name} className="field-label">{field.label}<input name={field.name} className="field-control mt-2" required maxLength={field.max} defaultValue={vehicle?.[field.name] ?? ''} pattern={field.name === 'year' ? '[0-9]{4}' : undefined} /></label>)}
      <label className="field-label">Availability<select name="status" className="field-control mt-2" defaultValue={vehicle?.status ?? 'hidden'}><option value="hidden">Draft / hidden</option><option value="available">Available</option><option value="reserved">Reserved</option><option value="sold">Sold (hidden from site)</option></select></label>
      <label className="field-label">Vehicle photo<input type="file" name="photo" className="field-control mt-2" accept="image/jpeg,image/png,image/webp" /><span className="mt-2 block text-caption text-ink-mute">JPEG, PNG or WebP, up to 8 MB.</span></label></div>
      <button className="btn btn-primary" type="submit">Save vehicle</button>{vehicle ? <Link href="/admin/inventory" className="btn btn-ghost ml-3">Add another vehicle</Link> : null}
    </form><ul className="mt-8 divide-y divide-line">{all.map((item) => <li key={item.id} className="flex flex-wrap justify-between gap-3 py-5"><div><strong>{item.title}</strong><p className="mt-1 text-caption text-ink-mute">{item.price} · {item.sellingDealership} · {item.status}</p></div><Link className="btn btn-ghost" href={`/admin/inventory?edit=${item.id}`}>Edit vehicle</Link></li>)}</ul>
  </>;
}
