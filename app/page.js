'use client';

import { useState, useEffect } from 'react';

export default function Home() {
  // State-ek
  const [tasks, setTasks] = useState([]);
  const [todos, setTodos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('tasks');
  
  // Űrlap state-ek
  const [newItem, setNewItem] = useState({
    title: '',
    description: '',
    due_date: '',
    priority: 2,
    category_id: '',
    type: 'task'
  });
  
  // Szűrési state-ek
  const [filter, setFilter] = useState({
    tasks: {
      completed: 'all',
      category: 'all',
      priority: 'all'
    },
    todos: {
      completed: 'all',
      category: 'all',
      priority: 'all'
    }
  });

  // Adatok betöltése
  useEffect(() => {
    fetchAllData();
  }, []);

  async function fetchAllData() {
    setLoading(true);
    try {
      const [tasksRes, todosRes, categoriesRes, statsRes] = await Promise.all([
        fetch('/api/tasks'),
        fetch('/api/todos'),
        fetch('/api/categories'),
        fetch('/api/stats')
      ]);
      
      const tasksData = await tasksRes.json();
      const todosData = await todosRes.json();
      const categoriesData = await categoriesRes.json();
      const statsData = await statsRes.json();
      
      setTasks(tasksData);
      setTodos(todosData);
      setCategories(categoriesData);
      setStats(statsData);
    } catch (error) {
      console.error('Hiba:', error);
      alert('Hiba történt az adatok betöltésekor!');
    } finally {
      setLoading(false);
    }
  }

  // Task állapot váltás
  async function toggleTask(id) {
    try {
      const res = await fetch(`/api/tasks/${id}/toggle`, { method: 'PATCH' });
      if (res.ok) fetchAllData();
    } catch (error) {
      console.error('Hiba:', error);
    }
  }

  // Todo állapot váltás
  async function toggleTodo(id) {
    try {
      const res = await fetch(`/api/todos/${id}/toggle`, { method: 'PATCH' });
      if (res.ok) fetchAllData();
    } catch (error) {
      console.error('Hiba:', error);
    }
  }

  // Task törlése
  async function deleteTask(id) {
    if (!confirm('Biztosan törlöd?')) return;
    try {
      const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
      if (res.ok) fetchAllData();
    } catch (error) {
      console.error('Hiba:', error);
    }
  }

  // Todo törlése
  async function deleteTodo(id) {
    if (!confirm('Biztosan törlöd?')) return;
    try {
      const res = await fetch(`/api/todos/${id}`, { method: 'DELETE' });
      if (res.ok) fetchAllData();
    } catch (error) {
      console.error('Hiba:', error);
    }
  }

  // Új elem hozzáadása
  async function handleSubmit(e) {
    e.preventDefault();
    
    if (!newItem.title.trim()) {
      alert('A cím megadása kötelező!');
      return;
    }
    
    const endpoint = newItem.type === 'task' ? '/api/tasks' : '/api/todos';
    const body = newItem.type === 'task' 
      ? {
          title: newItem.title,
          description: newItem.description || null,
          due_date: newItem.due_date || null,
          priority: parseInt(newItem.priority),
          category_id: newItem.category_id || null
        }
      : {
          title: newItem.title,
          description: newItem.description || null,
          priority: parseInt(newItem.priority),
          category_id: newItem.category_id || null
        };
    
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
      
      if (res.ok) {
        setNewItem({
          title: '',
          description: '',
          due_date: '',
          priority: 2,
          category_id: '',
          type: 'task'
        });
        setActiveTab('tasks');
        fetchAllData();
      }
    } catch (error) {
      console.error('Hiba:', error);
    }
  }

  // Szűrt taskok
  const filteredTasks = tasks.filter(task => {
    if (filter.tasks.completed !== 'all') {
      const isCompleted = filter.tasks.completed === 'completed';
      if (task.completed !== isCompleted) return false;
    }
    if (filter.tasks.category !== 'all' && task.category_id != filter.tasks.category) return false;
    if (filter.tasks.priority !== 'all' && task.priority != filter.tasks.priority) return false;
    return true;
  });

  // Szűrt todok
  const filteredTodos = todos.filter(todo => {
    if (filter.todos.completed !== 'all') {
      const isCompleted = filter.todos.completed === 'completed';
      if (todo.completed !== isCompleted) return false;
    }
    if (filter.todos.category !== 'all' && todo.category_id != filter.todos.category) return false;
    if (filter.todos.priority !== 'all' && todo.priority != filter.todos.priority) return false;
    return true;
  });

  // Priority szöveg
  function getPriorityText(priority) {
    const map = { 1: 'Alacsony', 2: 'Közepes', 3: 'Magas' };
    return map[priority] || 'Ismeretlen';
  }

  // Dátum formázás
  function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('hu-HU');
  }

  if (loading) {
    return (
      <div>
        <p>Betöltés...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Fejléc */}
      <div>
        <h1>📅 Határidőnapló</h1>
        
        {stats && (
          <div>
            <div>
              <span>{stats.tasks.active}</span>
              <span>aktív feladat</span>
            </div>
            <div>
              <span>{stats.todos.active}</span>
              <span>aktív teendő</span>
            </div>
            {stats.tasks.overdue > 0 && (
              <div>
                <span>{stats.tasks.overdue}</span>
                <span>lejárt</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Navigáció */}
      <div>
        <button onClick={() => setActiveTab('tasks')}>
          ⏰ Feladatok ({filteredTasks.length})
        </button>
        <button onClick={() => setActiveTab('todos')}>
          ✅ Teendők ({filteredTodos.length})
        </button>
        <button onClick={() => setActiveTab('add')}>
          ➕ Új hozzáadása
        </button>
        <button onClick={fetchAllData}>
          🔄 Frissítés
        </button>
      </div>

      {/* Tasks nézet */}
      {activeTab === 'tasks' && (
        <div>
          {/* Task szűrők */}
          <div>
            <select 
              value={filter.tasks.completed}
              onChange={(e) => setFilter({
                ...filter, 
                tasks: {...filter.tasks, completed: e.target.value}
              })}
            >
              <option value="all">Minden állapot</option>
              <option value="active">Aktív</option>
              <option value="completed">Kész</option>
            </select>
            
            <select 
              value={filter.tasks.category}
              onChange={(e) => setFilter({
                ...filter, 
                tasks: {...filter.tasks, category: e.target.value}
              })}
            >
              <option value="all">Minden kategória</option>
              {categories.filter(c => c.type === 'both' || c.type === 'task').map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            
            <select 
              value={filter.tasks.priority}
              onChange={(e) => setFilter({
                ...filter, 
                tasks: {...filter.tasks, priority: e.target.value}
              })}
            >
              <option value="all">Minden prioritás</option>
              <option value="3">Magas</option>
              <option value="2">Közepes</option>
              <option value="1">Alacsony</option>
            </select>
          </div>

          {/* Task lista */}
          {filteredTasks.length === 0 ? (
            <p>Nincs megjeleníthető feladat</p>
          ) : (
            <ul>
              {filteredTasks.map(task => (
                <li key={task.id}>
                  <div>
                    <input 
                      type="checkbox"
                      checked={task.completed}
                      onChange={() => toggleTask(task.id)}
                    />
                    <span style={{textDecoration: task.completed ? 'line-through' : 'none'}}>
                      {task.title}
                    </span>
                    <button onClick={() => deleteTask(task.id)}>
                      🗑️ Törlés
                    </button>
                  </div>
                  
                  {task.description && (
                    <p>{task.description}</p>
                  )}
                  
                  <div>
                    {task.category_name && (
                      <span>[{task.category_name}]</span>
                    )}
                    
                    <span>Prioritás: {getPriorityText(task.priority)}</span>
                    
                    {task.due_date && (
                      <span>
                        Határidő: {formatDate(task.due_date)}
                        {new Date(task.due_date) < new Date() && !task.completed && ' (LEJÁRT!)'}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Todos nézet */}
      {activeTab === 'todos' && (
        <div>
          {/* Todo szűrők */}
          <div>
            <select 
              value={filter.todos.completed}
              onChange={(e) => setFilter({
                ...filter, 
                todos: {...filter.todos, completed: e.target.value}
              })}
            >
              <option value="all">Minden állapot</option>
              <option value="active">Aktív</option>
              <option value="completed">Kész</option>
            </select>
            
            <select 
              value={filter.todos.category}
              onChange={(e) => setFilter({
                ...filter, 
                todos: {...filter.todos, category: e.target.value}
              })}
            >
              <option value="all">Minden kategória</option>
              {categories.filter(c => c.type === 'both' || c.type === 'todo').map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            
            <select 
              value={filter.todos.priority}
              onChange={(e) => setFilter({
                ...filter, 
                todos: {...filter.todos, priority: e.target.value}
              })}
            >
              <option value="all">Minden prioritás</option>
              <option value="3">Magas</option>
              <option value="2">Közepes</option>
              <option value="1">Alacsony</option>
            </select>
          </div>

          {/* Todo lista */}
          {filteredTodos.length === 0 ? (
            <p>Nincs megjeleníthető teendő</p>
          ) : (
            <ul>
              {filteredTodos.map(todo => (
                <li key={todo.id}>
                  <div>
                    <input 
                      type="checkbox"
                      checked={todo.completed}
                      onChange={() => toggleTodo(todo.id)}
                    />
                    <span style={{textDecoration: todo.completed ? 'line-through' : 'none'}}>
                      {todo.title}
                    </span>
                    <button onClick={() => deleteTodo(todo.id)}>
                      🗑️ Törlés
                    </button>
                  </div>
                  
                  {todo.description && (
                    <p>{todo.description}</p>
                  )}
                  
                  <div>
                    {todo.category_name && (
                      <span>[{todo.category_name}]</span>
                    )}
                    <span>Prioritás: {getPriorityText(todo.priority)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Új hozzáadása nézet */}
      {activeTab === 'add' && (
        <div>
          <h2>Új {newItem.type === 'task' ? 'feladat' : 'teendő'}</h2>
          
          <form onSubmit={handleSubmit}>
            {/* Típus választó */}
            <div>
              <p>Típus:</p>
              <label>
                <input
                  type="radio"
                  name="type"
                  value="task"
                  checked={newItem.type === 'task'}
                  onChange={(e) => setNewItem({...newItem, type: e.target.value})}
                />
                ⏰ Határidős feladat
              </label>
              <label>
                <input
                  type="radio"
                  name="type"
                  value="todo"
                  checked={newItem.type === 'todo'}
                  onChange={(e) => setNewItem({...newItem, type: e.target.value})}
                />
                ✅ Egyszerű teendő
              </label>
            </div>

            {/* Cím */}
            <div>
              <label>Cím *</label>
              <input
                type="text"
                value={newItem.title}
                onChange={(e) => setNewItem({...newItem, title: e.target.value})}
                placeholder="Pl. Bevásárlás"
                required
              />
            </div>

            {/* Leírás */}
            <div>
              <label>Leírás (opcionális)</label>
              <textarea
                value={newItem.description}
                onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                placeholder="Részletek..."
                rows="3"
              />
            </div>

            {/* Határidő (csak tasknál) */}
            {newItem.type === 'task' && (
              <div>
                <label>Határidő (opcionális)</label>
                <input
                  type="date"
                  value={newItem.due_date}
                  onChange={(e) => setNewItem({...newItem, due_date: e.target.value})}
                />
              </div>
            )}

            {/* Prioritás */}
            <div>
              <label>Prioritás</label>
              <select
                value={newItem.priority}
                onChange={(e) => setNewItem({...newItem, priority: e.target.value})}
              >
                <option value="1">Alacsony</option>
                <option value="2">Közepes</option>
                <option value="3">Magas</option>
              </select>
            </div>

            {/* Kategória */}
            <div>
              <label>Kategória (opcionális)</label>
              <select
                value={newItem.category_id}
                onChange={(e) => setNewItem({...newItem, category_id: e.target.value})}
              >
                <option value="">Nincs kategória</option>
                {categories
                  .filter(c => c.type === 'both' || c.type === newItem.type)
                  .map(cat => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
              </select>
            </div>

            {/* Gombok */}
            <div>
              <button type="button" onClick={() => setActiveTab('tasks')}>
                Mégse
              </button>
              <button type="submit">
                Mentés
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}