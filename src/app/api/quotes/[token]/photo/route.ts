import { NextResponse } from 'next/server';
import { publicQuotation } from '@/lib/quotations';
import { openUpload } from '@/lib/store';

export const runtime = 'nodejs';
export async function GET(_request: Request, { params }: { params: { token: string } }) {
  const quote = await publicQuotation(params.token);
  if (!quote?.photo) return new NextResponse('Not found', { status: 404 });
  try {
    const { stream } = await openUpload(quote.photo);
    return new NextResponse(stream as unknown as ReadableStream, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' } });
  } catch { return new NextResponse('Not found', { status: 404 }); }
}
