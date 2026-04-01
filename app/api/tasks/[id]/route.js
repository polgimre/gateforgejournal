import { query } from '@/lib/db';
import { verifyToken, unauthorizedResponse } from '@/lib/auth';
import { NextResponse } from 'next/server';

// Egy task lekérése
export async function GET(request, { params }) {
  try {
    const payload = verifyToken(request);
    if (!payload) {
      return unauthorizedResponse();
    }

    const userId = payload.userId;
    const { id } = await params;
    const tasks = await query(`
      SELECT tasks.*, categories.name as category_name, categories.color as category_color 
      FROM tasks 
      LEFT JOIN categories ON tasks.category_id = categories.id 
      WHERE tasks.id = ? AND tasks.user_id = ?
    `, [id, userId]);
    
    if (tasks.length === 0) {
      return NextResponse.json({ error: 'Feladat nem található' }, { status: 404 });
    }
    
    return NextResponse.json(tasks[0]);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Task módosítása
export async function PUT(request, { params }) {
  try {
    const payload = verifyToken(request);
    if (!payload) {
      return unauthorizedResponse();
    }

    const userId = payload.userId;
    const { id } = await params;
    const body = await request.json();
    const { title, description, due_date, priority, completed, category_id } = body;
    
    const tasks = await query('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
    if (tasks.length === 0) {
      return NextResponse.json({ error: 'Feladat nem található' }, { status: 404 });
    }
    
    await query(
      `UPDATE tasks SET 
        title = ?, 
        description = ?, 
        due_date = ?, 
        priority = ?, 
        completed = ?,
        category_id = ?
      WHERE id = ? AND user_id = ?`,
      [
        title || tasks[0].title, 
        description !== undefined ? description : tasks[0].description, 
        due_date || tasks[0].due_date, 
        priority || tasks[0].priority, 
        completed !== undefined ? (completed ? 1 : 0) : tasks[0].completed,
        category_id !== undefined ? category_id : tasks[0].category_id,
        id,
        userId
      ]
    );
    
    const updated = await query(`
      SELECT tasks.*, categories.name as category_name, categories.color as category_color 
      FROM tasks 
      LEFT JOIN categories ON tasks.category_id = categories.id 
      WHERE tasks.id = ?
    `, [id]);
    
    return NextResponse.json(updated[0]);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Task törlése
export async function DELETE(request, { params }) {
  try {
    const payload = verifyToken(request);
    if (!payload) {
      return unauthorizedResponse();
    }

    const userId = payload.userId;
    const { id } = await params;
    
    const task = await query('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
    if (task.length === 0) {
      return NextResponse.json({ error: 'Task nem található' }, { status: 404 });
    }
    
    await query('DELETE FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
    return NextResponse.json({ message: 'Feladat törölve' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}