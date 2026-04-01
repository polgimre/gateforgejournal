import { query } from '@/lib/db';
import { verifyToken, unauthorizedResponse } from '@/lib/auth';
import { NextResponse } from 'next/server';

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
      SELECT todos.*, categories.name as category_name, categories.color as category_color 
      FROM todos 
      LEFT JOIN categories ON todos.category_id = categories.id
      WHERE todos.user_id = ?
    `;
    let params = [userId];
    
    if (completed !== null) {
      sql += ' AND todos.completed = ?';
      params.push(completed === 'true' ? 1 : 0);
    }
    
    if (category) {
      sql += ' AND todos.category_id = ?';
      params.push(category);
    }
    
    if (priority) {
      sql += ' AND todos.priority = ?';
      params.push(priority);
    }
    
    sql += ' ORDER BY priority DESC, created_at DESC';
    
    const todos = await query(sql, params);
    return NextResponse.json(todos);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const payload = verifyToken(request);
    if (!payload) {
      return unauthorizedResponse();
    }

    const userId = payload.userId;
    const body = await request.json();
    const { title, description, priority, category_id } = body;
    
    if (!title) {
      return NextResponse.json({ error: 'A cím kötelező' }, { status: 400 });
    }
    
    const result = await query(
      'INSERT INTO todos (user_id, title, description, priority, category_id) VALUES (?, ?, ?, ?, ?)',
      [userId, title, description || null, priority || 2, category_id || null]
    );
    
    const newTodo = await query(`
      SELECT todos.*, categories.name as category_name, categories.color as category_color 
      FROM todos 
      LEFT JOIN categories ON todos.category_id = categories.id 
      WHERE todos.id = ?
    `, [result.insertId]);
    
    return NextResponse.json(newTodo[0], { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}