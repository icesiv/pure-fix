import { NextResponse } from 'next/server';
import { getDb } from '../../../../lib/db';

export async function POST(req) {
  const db = getDb();
  const { username, password } = await req.json();

  if (!username || !password) {
    return NextResponse.json({ error: 'Username and password required' }, { status: 400 });
  }

  const users = db.users || [];
  const user = users.find(u => u.username === username && u.password === password);

  if (user) {
    const { password: _, ...userWithoutPassword } = user;
    return NextResponse.json({ success: true, user: userWithoutPassword });
  } else {
    return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
  }
}
