import { NextResponse } from 'next/server';

// Payment events must not change quotation records while online payments are off.
export async function POST() {
  return NextResponse.json({ error: 'Website payment processing has been removed.' }, { status: 410 });
}
