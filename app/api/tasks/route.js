import { query } from '@/lib/db';
import { verifyToken, unauthorizedResponse } from '@/lib/auth';
import { NextResponse } from 'next/server';

// Összes task lekérése (szűréssel)
export async function GET(request) {
  try {
    const payload = verifyToken(request);
    if (!payload) {
      return unauthorizedResponse();
    }

    const userId = payload.userId;
    const { searchParams } = new URL(request.url);
    const completed = searchParams.get('completed');
    const category = searchParams.get('category');
    const priority = searchParams.get('priority');
    
    let sql = `
      SELECT tasks.*, categories.name as category_name, categories.color as category_color 
      FROM tasks 
      LEFT JOIN categories ON tasks.category_id = categories.id
      WHERE tasks.user_id = ?
    `;
    let params = [userId];
    
    if (completed !== null) {
      sql += ' AND tasks.completed = ?';
      params.push(completed === 'true' ? 1 : 0);
    }
    
    if (category) {
      sql += ' AND tasks.category_id = ?';
      params.push(category);
    }
    
    if (priority) {
      sql += ' AND tasks.priority = ?';
      params.push(priority);
    }
    
    sql += ' ORDER BY due_date ASC, priority DESC';
    
    const tasks = await query(sql, params);
    return NextResponse.json(tasks);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Új task létrehozása
export async function POST(request) {
  try {
    const payload = verifyToken(request);
    if (!payload) {
      return unauthorizedResponse();
    }

    const userId = payload.userId;
    const body = await request.json();
    const { title, description, due_date, priority, category_id } = body;
    
    if (!title) {
      return NextResponse.json({ error: 'A cím kötelező' }, { status: 400 });
    }
    
    const result = await query(
      'INSERT INTO tasks (user_id, title, description, due_date, priority, category_id) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, title, description || null, due_date || null, priority || 2, category_id || null]
    );
    
    const newTask = await query(`
      SELECT tasks.*, categories.name as category_name, categories.color as category_color 
      FROM tasks 
      LEFT JOIN categories ON tasks.category_id = categories.id 
      WHERE tasks.id = ?
    `, [result.insertId]);
    
    return NextResponse.json(newTask[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}