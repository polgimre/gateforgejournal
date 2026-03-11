import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

// Todo completed állapotának váltása (PATCH kérés)
export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    
    // Ellenőrizzük, hogy létezik-e a todo
    const todos = await query('SELECT completed FROM todos WHERE id = ?', [id]);
    if (todos.length === 0) {
      return NextResponse.json({ error: 'A todo nem található' }, { status: 404 });
    }
    
    // Állapot váltás: true -> false, false -> true
    const newStatus = todos[0].completed ? 0 : 1;
    
    // Frissítés
    await query('UPDATE todos SET completed = ? WHERE id = ?', [newStatus, id]);
    
    // Frissített adatok lekérése
    const updated = await query(`
      SELECT todos.*, categories.name as category_name, categories.color as category_color 
      FROM todos 
      LEFT JOIN categories ON todos.category_id = categories.id 
      WHERE todos.id = ?
    `, [id]);
    
    return NextResponse.json({
      message: `Todo állapota módosult: ${newStatus ? 'kész' : 'aktív'}`,
      todo: updated[0]
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Opcionális: OPTIONS kérés kezelése (CORS miatt, ha kell)
export async function OPTIONS() {
  return NextResponse.json({}, { status: 200 });
}