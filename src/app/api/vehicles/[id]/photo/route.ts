import { NextResponse } from 'next/server';
import { listVehicles } from '@/lib/quotations';
import { openUpload } from '@/lib/store';

export const runtime = 'nodejs';
export async function GET(_request: Request, { params }: { params: { id: string } }) {
  const vehicle = (await listVehicles()).find((item) => item.id === params.id && ['available', 'reserved'].includes(item.status));
  if (!vehicle?.photo) return new NextResponse('Not found', { status: 404 });
  try { const { stream } = await openUpload(vehicle.photo); return new NextResponse(stream as unknown as ReadableStream, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } }); }
  catch { return new NextResponse('Not found', { status: 404 }); }
}
