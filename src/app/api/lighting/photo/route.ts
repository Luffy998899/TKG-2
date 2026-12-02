import { NextResponse } from 'next/server';
import { readRecords, openUpload } from '@/lib/store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET() {
  const media = await readRecords<{ photo?: string }>('lighting-media.json', {});
  if (!media.photo) return new NextResponse('Not found', { status: 404 });
  try { const { stream } = await openUpload(media.photo); return new NextResponse(stream as unknown as ReadableStream, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } }); }
  catch { return new NextResponse('Not found', { status: 404 }); }
}
