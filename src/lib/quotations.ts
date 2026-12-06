import { randomBytes, randomUUID } from 'node:crypto';
import { z } from 'zod';
import { quoteTotals } from '@/lib/quote-math';
import { changeRecords, readRecords } from '@/lib/store';

const cents = z.number().int().min(0).max(100_000_000);
export const pointSchema = z.object({ x: z.number().min(0).max(1), y: z.number().min(0).max(1) });
export const quoteInputSchema = z.object({
  customerName: z.string().trim().min(2).max(200), customerEmail: z.string().email().max(254),
  customerId: z.string().uuid().or(z.literal('')).default(''), address: z.string().trim().min(3).max(300),
  service: z.string().trim().min(2).max(100), title: z.string().trim().min(2).max(160),
  specifications: z.string().max(8000), warranty: z.string().max(4000), installation: z.string().max(4000),
  expiresAt: z.string().datetime(), taxBps: z.number().int().min(0).max(10000), depositBps: z.number().int().min(0).max(10000),
  packages: z.array(z.object({ name: z.string().trim().min(1).max(100), discountCents: cents, items: z.array(z.object({ description: z.string().trim().min(1).max(300), quantity: z.number().positive().max(10000).multipleOf(0.01), unit: z.string().max(25), rateCents: cents })).min(1).max(30) })).min(1).max(5),
  rooflines: z.array(z.array(pointSchema).min(2).max(200)).max(30),
});
export type QuoteInput = z.infer<typeof quoteInputSchema>;
export type Point = z.infer<typeof pointSchema>;
export type Quotation = QuoteInput & {
  id: string; token: string; version: number; status: 'draft' | 'sent' | 'accepted' | 'paid' | 'revoked';
  createdAt: string; updatedAt: string; sentAt?: string; viewedAt?: string; viewCount: number;
  acceptedAt?: string; acceptedName?: string; selectedPackage?: number; photo?: string;
  // Legacy payment fields are retained for existing records and omitted from public props.
  // Website checkout and webhook processing are retired; these fields enable no payment flow.
  paidAt?: string; stripeSessionId?: string; stripeEventId?: string;
};
export { quoteTotals, money } from '@/lib/quote-math';
export const listQuotations = () => readRecords<Quotation[]>('quotations.json', []);
export const validToken = (token: string) => /^[a-f0-9]{64}$/.test(token);
export async function publicQuotation(token: string) {
  if (!validToken(token)) return undefined;
  return (await listQuotations()).find((quote) => quote.token === token && !['draft', 'revoked'].includes(quote.status));
}
export function quoteIsExpired(quote: Quotation) { return Date.parse(quote.expiresAt) <= Date.now(); }
export async function saveQuotation(input: unknown, id?: string, version?: number, photo?: string) {
  const parsed = quoteInputSchema.parse(input);
  parsed.packages.forEach((pack) => quoteTotals(pack, parsed.taxBps, parsed.depositBps));
  return changeRecords<Quotation[], Quotation>('quotations.json', [], (all) => {
    const old = id ? all.find((quote) => quote.id === id) : undefined;
    if (id && (!old || old.version !== version)) throw new Error('Quotation changed. Reload before saving.');
    if (old && ['accepted', 'paid'].includes(old.status)) throw new Error('Accepted quotations are locked. Create a new quotation for changes.');
    const now = new Date().toISOString();
    const record: Quotation = { ...parsed, id: old?.id ?? randomUUID(), token: randomBytes(32).toString('hex'), version: (old?.version ?? 0) + 1, status: 'draft', createdAt: old?.createdAt ?? now, updatedAt: now, viewCount: 0, photo: photo ?? old?.photo };
    return { value: [record, ...all.filter((quote) => quote.id !== record.id)], result: record };
  });
}
export async function updateQuotation<R>(id: string, update: (quote: Quotation) => R) {
  return changeRecords<Quotation[], R>('quotations.json', [], (all) => {
    const record = all.find((quote) => quote.id === id);
    if (!record) throw new Error('Quotation not found.');
    const result = update(record);
    return { value: all, result };
  });
}

export type Vehicle = { id: string; title: string; year: string; mileage: string; price: string; bodyType: string; sellingDealership: string; image?: { src: string; alt: string }; photo?: string; status: 'available' | 'reserved' | 'sold' | 'hidden' };
export const vehicleSchema = z.object({ id: z.string().uuid().optional(), title: z.string().trim().min(2).max(150), year: z.string().regex(/^\d{4}$/), mileage: z.string().min(1).max(40), price: z.string().min(1).max(40), bodyType: z.string().min(1).max(50), sellingDealership: z.string().trim().min(2).max(150), status: z.enum(['available', 'reserved', 'sold', 'hidden']) });
export const listVehicles = () => readRecords<Vehicle[]>('vehicles.json', []);
