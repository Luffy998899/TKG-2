import { createHmac, randomUUID } from 'node:crypto';
import { NextResponse } from 'next/server';
import { isAuthenticated } from '@/lib/admin-auth';

export const runtime = 'nodejs';
export async function POST(request: Request) {
  if (!isAuthenticated()) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  if (request.headers.get('origin') !== new URL(request.url).origin) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  const url = process.env.CRM_INGEST_URL;
  const secret = process.env.CRM_INGEST_SECRET;
  if (!url || !secret || secret.length < 32) return NextResponse.json({ error: 'CRM connection is not configured. Open Customers in the CRM to manage records; you can still prepare a draft here.' }, { status: 503 });
  try {
    const input = await request.json();
    if (typeof input.q !== 'string' || input.q.trim().length < 2 || input.q.length > 100) return NextResponse.json({ error: 'Enter at least two characters.' }, { status: 400 });
    const body = JSON.stringify({ purpose: 'customer-lookup', q: input.q.trim(), nonce: randomUUID() });
    const timestamp = String(Math.floor(Date.now() / 1000));
    const signature = createHmac('sha256', secret).update(`${timestamp}.${body}`).digest('hex');
    const endpoint = new URL(url); endpoint.pathname = endpoint.pathname.replace(/\/lead\/?$/, '/customer-lookup');
    const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-TKG-Timestamp': timestamp, 'X-TKG-Signature': `v1=${signature}` }, body, cache: 'no-store', signal: AbortSignal.timeout(6000) });
    if (!response.ok) throw new Error('Customer search is unavailable. Please check the CRM connection.');
    return NextResponse.json(await response.json(), { headers: { 'Cache-Control': 'private, no-store' } });
  } catch (error) { return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not search customers.' }, { status: 503 }); }
}
