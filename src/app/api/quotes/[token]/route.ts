import { NextResponse } from 'next/server';
import { z } from 'zod';
import { publicQuotation, quoteIsExpired, updateQuotation } from '@/lib/quotations';

export const runtime = 'nodejs';
export async function POST(request: Request, { params }: { params: { token: string } }) {
  if (request.headers.get('origin') !== new URL(request.url).origin) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const found = await publicQuotation(params.token);
  if (!found) return NextResponse.json({ error: 'Quotation unavailable.' }, { status: 404 });
  try {
    const body = z.object({ action: z.enum(['view', 'accept']), name: z.string().trim().min(2).max(200).optional(), package: z.number().int().min(0).max(4).optional(), version: z.number().int(), consent: z.literal(true).optional() }).parse(await request.json());
    const result = await updateQuotation(found.id, (quote) => {
      if (quote.token !== params.token || quote.version !== body.version || quote.status === 'revoked' || quote.status === 'draft') throw new Error('Quotation changed. Request a new link.');
      if (body.action === 'view') {
        if (!quote.viewedAt || Date.now() - Date.parse(quote.viewedAt) > 60_000) { quote.viewedAt = new Date().toISOString(); quote.viewCount += 1; }
        return { status: quote.status };
      }
      if (quote.status === 'accepted' || quote.status === 'paid') return { status: quote.status };
      if (quoteIsExpired(quote)) throw new Error('This quotation has expired. Please contact us for an updated proposal.');
      if (!body.name || !body.consent || body.package === undefined || !quote.packages[body.package]) throw new Error('Enter your name, choose a package and confirm acceptance.');
      quote.status = 'accepted'; quote.acceptedAt = new Date().toISOString(); quote.acceptedName = body.name; quote.selectedPackage = body.package;
      return { status: quote.status };
    });
    return NextResponse.json(result);
  } catch (error) { return NextResponse.json({ error: error instanceof z.ZodError ? 'Please check the acceptance details.' : error instanceof Error ? error.message : 'Could not update the quotation.' }, { status: 400 }); }
}
