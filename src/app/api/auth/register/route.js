import { NextResponse } from 'next/server';
import { getDb, saveDb } from '../../../../lib/db';

export async function POST(req) {
  const db = getDb();
  const { username, password } = await req.json();

  if (!username || !password) {
    return NextResponse.json({ error: 'Username and password required' }, { status: 400 });
  }

  if (username.toLowerCase() === 'admin') {
    return NextResponse.json({ error: 'Username admin is reserved' }, { status: 400 });
  }

  if (!db.users) db.users = [];

  const exists = db.users.find(u => u.username === username);
  if (exists) {
    return NextResponse.json({ error: 'Username already taken' }, { status: 409 });
  }

  const newUser = {
    id: `u-${Math.floor(1000 + Math.random() * 9000)}`,
    username,
    password,
    role: 'client'
  };

  db.users.push(newUser);
  saveDb(db);

  const { password: _, ...userWithoutPassword } = newUser;
  return NextResponse.json({ success: true, user: userWithoutPassword });
}
