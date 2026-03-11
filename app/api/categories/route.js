import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

// Összes kategória lekérése (szűrhető típusra)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    
    let sql = 'SELECT * FROM categories';
    let params = [];
    
    if (type && (type === 'task' || type === 'todo' || type === 'both')) {
      sql += ' WHERE type = ? OR type = "both"';
      params.push(type);
    }
    
    sql += ' ORDER BY name';
    
    const categories = await query(sql, params);
    return NextResponse.json(categories);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Új kategória létrehozása
export async function POST(request) {
  try {
    const body = await request.json();
    const { name, color, type } = body;
    
    if (!name) {
      return NextResponse.json({ error: 'A név kötelező' }, { status: 400 });
    }
    
    const result = await query(
      'INSERT INTO categories (name, color, type) VALUES (?, ?, ?)',
      [name, color || '#808080', type || 'both']
    );
    
    const newCategory = await query('SELECT * FROM categories WHERE id = ?', [result.insertId]);
    return NextResponse.json(newCategory[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}