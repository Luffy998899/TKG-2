export function quoteTotals(pack: { discountCents: number; items: { quantity: number; rateCents: number }[] }, taxBps: number, depositBps: number) {
  const subtotal = pack.items.reduce((sum, item) => sum + Math.round(item.quantity * item.rateCents), 0);
  if (pack.discountCents > subtotal) throw new Error('Discount exceeds the package subtotal.');
  const taxable = subtotal - pack.discountCents;
  const tax = Math.round(taxable * taxBps / 10000);
  const total = taxable + tax;
  const deposit = Math.round(total * depositBps / 10000);
  if (![subtotal, tax, total, deposit].every(Number.isSafeInteger) || total > 100_000_000) throw new Error('Quotation total is too large.');
  return { subtotal, discount: pack.discountCents, tax, total, deposit };
}
export const money = (value: number) => new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' }).format(value / 100);
