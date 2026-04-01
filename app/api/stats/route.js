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

    // Task statisztikák
    const taskStats = await query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN completed = 0 THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN due_date = CURDATE() THEN 1 ELSE 0 END) as today,
        SUM(CASE WHEN due_date = DATE_ADD(CURDATE(), INTERVAL 1 DAY) THEN 1 ELSE 0 END) as tomorrow,
        SUM(CASE WHEN due_date < CURDATE() AND completed = 0 THEN 1 ELSE 0 END) as overdue
      FROM tasks
      WHERE user_id = ?
    `, [userId]);
    
    // Todo statisztikák
    const todoStats = await query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN completed = 0 THEN 1 ELSE 0 END) as active
      FROM todos
      WHERE user_id = ?
    `, [userId]);
    
    // Priority szerinti bontás (tasks)
    const tasksByPriority = await query(`
      SELECT priority, COUNT(*) as count
      FROM tasks
      WHERE user_id = ? AND completed = 0
      GROUP BY priority
      ORDER BY priority DESC
    `, [userId]);
    
    return NextResponse.json({
      tasks: taskStats[0],
      todos: todoStats[0],
      tasksByPriority
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}