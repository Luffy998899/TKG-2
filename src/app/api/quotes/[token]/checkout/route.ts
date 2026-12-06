import { NextResponse } from 'next/server';

// Retire existing checkout URLs even if Stripe credentials remain on the host.
export async function POST() {
  return NextResponse.json({ error: 'Website payments are not accepted. Please contact TKG for next steps.' }, { status: 410 });
}
