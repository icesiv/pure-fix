import { NextResponse } from 'next/server';
import { getDb, saveDb } from '../../../lib/db';

export async function POST(req) {
  const db = getDb();
  const order = await req.json();
  
  if (order.id) {
    const existingIndex = db.orders.findIndex(o => o.id === order.id);
    if (existingIndex >= 0) {
      db.orders[existingIndex] = order;
    } else {
      db.orders.unshift(order);
    }
  } else {
    order.id = 'ORD-' + Math.floor(1000 + Math.random() * 9000);
    order.date = new Date().toISOString();
    order.status = 'Pending';
    db.orders.unshift(order);
  }
  
  saveDb(db);
  return NextResponse.json({ success: true, order });
}
