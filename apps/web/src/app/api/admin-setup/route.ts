import { NextResponse } from 'next/server';
import { Client } from 'pg';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const client = new Client({ connectionString: 'postgresql://ecspy:password@localhost:5432/ecspy?schema=public' });
    await client.connect();
    
    // Add whatsapp_number column
    await client.query('ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS whatsapp_number TEXT;');
    
    await client.end();
    return NextResponse.json({ success: true, message: `Added whatsapp_number column` });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message });
  }
}
