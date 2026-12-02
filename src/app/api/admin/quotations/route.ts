import { NextResponse } from 'next/server';
import { isAuthenticated } from '@/lib/admin-auth';
import { listQuotations, saveQuotation, updateQuotation, quoteIsExpired } from '@/lib/quotations';
import { savePhoto } from '@/lib/save-photo';
import { removeUpload } from '@/lib/store';

export const runtime = 'nodejs';
export async function POST(request: Request) {
  if (!isAuthenticated()) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  if (request.headers.get('origin') !== new URL(request.url).origin) return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  let photo: string | undefined;
  let saved = false;
  try {
    const form = await request.formData();
    const raw = form.get('data');
    if (typeof raw !== 'string' || raw.length > 100_000) throw new Error('Invalid quotation.');
    const input = JSON.parse(raw);
    const action = form.get('action');
    if (action === 'publish' || action === 'revoke') {
      const quote = await updateQuotation(String(input.id), (record) => {
        if (record.version !== input.version) throw new Error('Reload this quotation before continuing.');
        if (record.status === 'accepted' || record.status === 'paid') throw new Error('Accepted quotations are locked.');
        if (action === 'publish') {
          if (quoteIsExpired(record)) throw new Error('Set a future expiry date.');
          if (!record.specifications.trim() || !record.warranty.trim() || !record.installation.trim()) throw new Error('Enter product specifications, warranty terms and installation scope before sharing.');
          if (record.service === 'permanent-lighting' && (!record.photo || !record.rooflines.length)) throw new Error('Add a house photo and roofline before sharing.');
          record.status = 'sent'; record.sentAt = new Date().toISOString();
        } else record.status = 'revoked';
        return record;
      });
      return NextResponse.json({ quote });
    }
    const file = form.get('photo');
    if (file instanceof File && file.size) photo = (await savePhoto(file, 'quotation')).storedName;
    const record = await saveQuotation(input.quote, input.id, input.version, photo);
    saved = true;
    return NextResponse.json({ quote: record });
  } catch (error) {
    if (photo && !saved) await removeUpload(photo);
    console.error('[quotation] save failed', error instanceof Error ? error.message : 'Invalid request');
    return NextResponse.json({ error: error instanceof Error && !error.message.startsWith('[') ? error.message : 'Check the quotation fields and try again.' }, { status: 400 });
  }
}
