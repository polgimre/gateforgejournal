import { query } from '@/lib/db';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';

// Jelszó hashelés (bcrypt helyett így egyszerűbb)
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export async function POST(request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return Response.json(
        { error: 'Felhasználónév és jelszó szükséges' },
        { status: 400 }
      );
    }

    // Felhasználó keresése
    const users = await query('SELECT * FROM users WHERE username = ?', [username]);
    const user = users[0];

    if (!user) {
      return Response.json(
        { error: 'Helytelen felhasználónév vagy jelszó' },
        { status: 401 }
      );
    }

    // Jelszó ellenőrzése
    const passwordHash = hashPassword(password);
    if (passwordHash !== user.password_hash) {
      return Response.json(
        { error: 'Helytelen felhasználónév vagy jelszó' },
        { status: 401 }
      );
    }

    // JWT token generálása
    const token = jwt.sign(
      { userId: user.id, username: user.username },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    return Response.json({
      token,
      userId: user.id,
      username: user.username,
      email: user.email
    });
  } catch (error) {
    console.error('Login error:', error);
    return Response.json(
      { error: 'Bejelentkezési hiba' },
      { status: 500 }
    );
  }
}
