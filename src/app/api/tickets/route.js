import { NextResponse } from 'next/server';
import { getDb, saveDb } from '../../../lib/db';

export async function POST(req) {
  const db = getDb();
  const body = await req.json();
  const { id, ticket } = body;
  
  if (!id || !ticket) return NextResponse.json({ error: 'Invalid data' }, { status: 400 });
  
  db.tickets[id] = ticket;
  saveDb(db);
  
  return NextResponse.json({ success: true, ticket });
}
