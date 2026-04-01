import { query } from '@/lib/db';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';

function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export async function POST(request) {
  try {
    const { username, email, password, firstName, lastName } = await request.json();

    // Validáció
    if (!username || !email || !password) {
      return Response.json(
        { error: 'Felhasználónév, email és jelszó szükséges' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return Response.json(
        { error: 'A jelszónak legalább 6 karakter hosszúnak kell lennie' },
        { status: 400 }
      );
    }

    // Felhasználó már létezik-e?
    const existingUsers = await query(
      'SELECT id FROM users WHERE username = ? OR email = ?',
      [username, email]
    );

    if (existingUsers.length > 0) {
      return Response.json(
        { error: 'Ez a felhasználónév vagy email már foglalt' },
        { status: 409 }
      );
    }

    // Jelszó hashelése
    const passwordHash = hashPassword(password);

    // Felhasználó létrehozása
    const result = await query(
      'INSERT INTO users (username, email, password_hash, first_name, last_name) VALUES (?, ?, ?, ?, ?)',
      [username, email, passwordHash, firstName || null, lastName || null]
    );
    const userId = result.insertId;

    // Default kategóriák létrehozása
    const defaultCategories = [
      { name: 'Személyes', color: '#4299E1', type: 'both' },
      { name: 'Munka', color: '#48BB78', type: 'both' },
      { name: 'Iskola', color: '#F56565', type: 'task' },
      { name: 'Bevásárlás', color: '#ED8936', type: 'todo' },
      { name: 'Sport', color: '#9F7AEA', type: 'both' }
    ];

    for (const cat of defaultCategories) {
      await query(
        'INSERT INTO categories (user_id, name, color, type) VALUES (?, ?, ?, ?)',
        [userId, cat.name, cat.color, cat.type]
      );
    }

    // JWT token generálása
    const token = jwt.sign(
      { userId, username },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    return Response.json({
      token,
      userId,
      username,
      email
    });
  } catch (error) {
    console.error('Register error:', error);
    return Response.json(
      { error: 'Regisztrációs hiba' },
      { status: 500 }
    );
  }
}
