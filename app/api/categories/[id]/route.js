import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

// Egy kategória lekérése
export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const categories = await query('SELECT * FROM categories WHERE id = ?', [id]);
    
    if (categories.length === 0) {
      return NextResponse.json({ error: 'Kategória nem található' }, { status: 404 });
    }
    
    return NextResponse.json(categories[0]);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Kategória módosítása
export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, color, type } = body;
    
    const categories = await query('SELECT * FROM categories WHERE id = ?', [id]);
    if (categories.length === 0) {
      return NextResponse.json({ error: 'Kategória nem található' }, { status: 404 });
    }
    
    await query(
      'UPDATE categories SET name = ?, color = ?, type = ? WHERE id = ?',
      [name || categories[0].name, color || categories[0].color, type || categories[0].type, id]
    );
    
    const updated = await query('SELECT * FROM categories WHERE id = ?', [id]);
    return NextResponse.json(updated[0]);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Kategória törlése
export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    
    // Először nullázzuk a kapcsolódó rekordokat
    await query('UPDATE tasks SET category_id = NULL WHERE category_id = ?', [id]);
    await query('UPDATE todos SET category_id = NULL WHERE category_id = ?', [id]);
    
    // Aztán töröljük a kategóriát
    await query('DELETE FROM categories WHERE id = ?', [id]);
    
    return NextResponse.json({ message: 'Kategória törölve' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}