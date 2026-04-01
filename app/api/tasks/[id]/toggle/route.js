import { query } from '@/lib/db';
import { verifyToken, unauthorizedResponse } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function PATCH(request, { params }) {
  try {
    const payload = verifyToken(request);
    if (!payload) {
      return unauthorizedResponse();
    }

    const userId = payload.userId;
    const { id } = await params;
    
    const tasks = await query('SELECT completed FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
    if (tasks.length === 0) {
      return NextResponse.json({ error: 'Feladat nem található' }, { status: 404 });
    }
    
    const newStatus = tasks[0].completed ? 0 : 1;
    await query('UPDATE tasks SET completed = ? WHERE id = ? AND user_id = ?', [newStatus, id, userId]);
    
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