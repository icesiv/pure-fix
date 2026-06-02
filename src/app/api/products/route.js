import { NextResponse } from 'next/server';
import { getDb, saveDb } from '../../../lib/db';

export async function POST(req) {
  const db = getDb();
  const product = await req.json();
  
  const existingIndex = db.products.findIndex(p => p.id === product.id);
  if (existingIndex >= 0) {
    db.products[existingIndex] = product;
  } else {
    db.products.push(product);
  }
  
  saveDb(db);
  return NextResponse.json({ success: true, product });
}

export async function DELETE(req) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  
  if (!id) return NextResponse.json({ error: 'Missing id' }, { status: 400 });
  
  const db = getDb();
  db.products = db.products.filter(p => p.id !== id);
  saveDb(db);
  
  return NextResponse.json({ success: true });
}
