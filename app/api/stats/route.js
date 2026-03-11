import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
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
    `);
    
    // Todo statisztikák
    const todoStats = await query(`
      SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN completed = 1 THEN 1 ELSE 0 END) as completed,
        SUM(CASE WHEN completed = 0 THEN 1 ELSE 0 END) as active
      FROM todos
    `);
    
    // Priority szerinti bontás (tasks)
    const tasksByPriority = await query(`
      SELECT priority, COUNT(*) as count
      FROM tasks
      WHERE completed = 0
      GROUP BY priority
      ORDER BY priority DESC
    `);
    
    return NextResponse.json({
      tasks: taskStats[0],
      todos: todoStats[0],
      tasksByPriority
    });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}