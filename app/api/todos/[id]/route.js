import { query } from '@/lib/db';
import { verifyToken, unauthorizedResponse } from '@/lib/auth';
import { NextResponse } from 'next/server';

// Egy todo lekérése ID alapján
export async function GET(request, { params }) {
  try {
    const payload = verifyToken(request);
    if (!payload) {
      return unauthorizedResponse();
    }

    const userId = payload.userId;
    const { id } = await params;
    
    const todos = await query(`
      SELECT todos.*, categories.name as category_name, categories.color as category_color 
      FROM todos 
      LEFT JOIN categories ON todos.category_id = categories.id 
      WHERE todos.id = ? AND todos.user_id = ?
    `, [id, userId]);
    
    if (todos.length === 0) {
      return NextResponse.json({ error: 'A todo nem található' }, { status: 404 });
    }
    
    return NextResponse.json(todos[0]);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Todo módosítása
export async function PUT(request, { params }) {
  try {
    const payload = verifyToken(request);
    if (!payload) {
      return unauthorizedResponse();
    }

    const userId = payload.userId;
    const { id } = await params;
    const body = await request.json();
    const { title, description, priority, completed, category_id } = body;
    
    // Először lekérdezzük a jelenlegi adatokat
    const todos = await query('SELECT * FROM todos WHERE id = ? AND user_id = ?', [id, userId]);
    if (todos.length === 0) {
      return NextResponse.json({ error: 'A todo nem található' }, { status: 404 });
    }
    
    // Frissítés - csak a megadott mezőket módosítjuk
    await query(
      `UPDATE todos SET 
        title = ?, 
        description = ?, 
        priority = ?, 
        completed = ?,
        category_id = ?
      WHERE id = ? AND user_id = ?`,
      [
        title || todos[0].title, 
        description !== undefined ? description : todos[0].description, 
        priority || todos[0].priority, 
        completed !== undefined ? (completed ? 1 : 0) : todos[0].completed,
        category_id !== undefined ? category_id : todos[0].category_id,
        id,
        userId
      ]
    );
    
    // A frissített adatok lekérése kategória adatokkal együtt
    const updated = await query(`
      SELECT todos.*, categories.name as category_name, categories.color as category_color 
      FROM todos 
      LEFT JOIN categories ON todos.category_id = categories.id 
      WHERE todos.id = ?
    `, [id]);
    
    return NextResponse.json(updated[0]);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Todo törlése
export async function DELETE(request, { params }) {
  try {
    const payload = verifyToken(request);
    if (!payload) {
      return unauthorizedResponse();
    }

    const userId = payload.userId;
    const { id } = await params;
    
    // Ellenőrizzük, hogy létezik-e és az aktuális felhasználóé
    const todos = await query('SELECT * FROM todos WHERE id = ? AND user_id = ?', [id, userId]);
    if (todos.length === 0) {
      return NextResponse.json({ error: 'A todo nem található' }, { status: 404 });
    }
    
    // Törlés
    await query('DELETE FROM todos WHERE id = ? AND user_id = ?', [id, userId]);
    
    return NextResponse.json({ 
      message: 'Todo sikeresen törölve',
      deletedId: id 
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}