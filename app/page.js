'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import MiniCalendar from './components/MiniCalendar';
import './styles/styles.css';
export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState(null);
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
    // Auth ellenőrzés
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/auth/login');
      return;
    }

    // Felhasználó adatok betöltése
    const username = localStorage.getItem('username');
    const email = localStorage.getItem('email');
    setUser({ username, email });

    fetchAllData();
  }, []);

  async function fetchAllData() {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = {
        'Authorization': `Bearer ${token}`
      };

      const [tasksRes, todosRes, categoriesRes, statsRes] = await Promise.all([
        fetch('/api/tasks', { headers }),
        fetch('/api/todos', { headers }),
        fetch('/api/categories', { headers }),
        fetch('/api/stats', { headers })
      ]);
      
      // Auth hiba kezelése
      if (tasksRes.status === 401 || todosRes.status === 401 || categoriesRes.status === 401 || statsRes.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        localStorage.removeItem('email');
        router.push('/auth/login');
        return;
      }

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
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/tasks/${id}/toggle`, { 
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) fetchAllData();
    } catch (error) {
      console.error('Hiba:', error);
    }
  }

  // Todo állapot váltás
  async function toggleTodo(id) {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/todos/${id}/toggle`, { 
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) fetchAllData();
    } catch (error) {
      console.error('Hiba:', error);
    }
  }

  // Task törlése
  async function deleteTask(id) {
    if (!confirm('Biztosan törlöd?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/tasks/${id}`, { 
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) fetchAllData();
    } catch (error) {
      console.error('Hiba:', error);
    }
  }

  // Todo törlése
  async function deleteTodo(id) {
    if (!confirm('Biztosan törlöd?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/todos/${id}`, { 
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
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
      const token = localStorage.getItem('token');
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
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

  // Logout függvény
  async function handleLogout() {
    try {
      const token = localStorage.getItem('token');
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
    } catch (error) {
      console.error('Logout hiba:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      localStorage.removeItem('email');
      router.push('/auth/login');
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
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: 'rgb(8, 8, 8)',
        flexDirection: 'column',
        gap: '24px'
      }}>
        <div className="loading-spinner"></div>
        <div style={{ fontSize: '18px', color: '#6f0000', fontWeight: '500' }}>
          Betöltés<span className="loading-dots"></span>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      
      {/* ═══════════════════════════════════════════════════════════
          HEADER (Fent, horizontális) 
          ═══════════════════════════════════════════════════════════ */}
      <header style={{ 
        backgroundColor: 'rgb(24, 24, 27)', 
        padding: '16px', 
        opacity: 0.95,
        borderBottom: '1px solid rgba(255,255,255,0.1)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
          {/* Fejléc kép + statisztika */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}>
            <Image 
              src="/images/gf_journal.png" 
              alt="Fejléc kép"
              width={200}
              height={80}
              style={{ width: 'auto', height: 'auto' }}
            />
            {stats && (
              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                <div style={{ backgroundColor: '#3b82f6', color: 'white', padding: '8px 12px', borderRadius: '4px', fontSize: '14px', fontWeight: 'bold' }}>
                  {stats.tasks.active} aktív feladat
                </div>
                <div style={{ backgroundColor: '#10b981', color: 'white', padding: '8px 12px', borderRadius: '4px', fontSize: '14px', fontWeight: 'bold' }}>
                  {stats.todos.active} aktív teendő
                </div>
                {stats.tasks.overdue > 0 && (
                  <div style={{ backgroundColor: '#ef4444', color: 'white', padding: '8px 12px', borderRadius: '4px', fontSize: '14px', fontWeight: 'bold' }}>
                    {stats.tasks.overdue} lejárt
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Felhasználó info és logout */}
          {user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ color: '#b3b3b3', fontSize: '14px' }}>
                👤 {user.username}
              </span>
              <button 
                onClick={handleLogout}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#ef4444',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: '500'
                }}
              >
                🚪 Kijelentkezés
              </button>
            </div>
          )}
        </div>
      </header>

      {/* ═══════════════════════════════════════════════════════════
          FŐSÁVOK (Oldalsáv + Tartalom)
          ═══════════════════════════════════════════════════════════ */}
      <div className="layout-container" style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        
        {/* ───────────────────────────────────────────────────────
            BAL OLDALSÁV (1/8 - Navigáció & Naptár)
            ─────────────────────────────────────────────────────── */}
        <aside style={{
          width: '12.5%',
          backgroundColor: 'rgb(39, 39, 42)',
          borderRight: '1px solid rgba(255,255,255,0.1)',
          padding: '16px',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          {/* Navigáció gombok */}
          <nav style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button 
              onClick={() => setActiveTab('tasks')}
              style={{
                padding: '10px 12px',
                backgroundColor: activeTab === 'tasks' ? '#3b82f6' : 'rgb(63, 63, 70)',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '500',
                transition: 'all 0.2s'
              }}
            >
              ⏰ Feladatok ({filteredTasks.length})
            </button>
            <button 
              onClick={() => setActiveTab('todos')}
              style={{
                padding: '10px 12px',
                backgroundColor: activeTab === 'todos' ? '#10b981' : 'rgb(63, 63, 70)',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '500',
                transition: 'all 0.2s'
              }}
            >
              ✅ Teendők ({filteredTodos.length})
            </button>
            <button 
              onClick={() => setActiveTab('add')}
              style={{
                padding: '10px 12px',
                backgroundColor: activeTab === 'add' ? '#f59e0b' : 'rgb(63, 63, 70)',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '500',
                transition: 'all 0.2s'
              }}
            >
              ➕ Új hozzáadása
            </button>
            <button 
              onClick={fetchAllData}
              style={{
                padding: '10px 12px',
                backgroundColor: 'rgb(63, 63, 70)',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: '500',
                transition: 'all 0.2s'
              }}
            >
              🔄 Frissítés
            </button>
          {/* Naptár */}
          <div>
            <MiniCalendar />
          </div>
          </nav>
        </aside>

        {/* ───────────────────────────────────────────────────────
            FŐ TARTALOM (7/8 - Tasks/Todos/Add)
            ─────────────────────────────────────────────────────── */}
        <main style={{
          flex: 1,
          padding: '24px',
          overflowY: 'auto',
          color: '#b3b3b3'
        }}>

          {/* Tasks nézet */}
          {activeTab === 'tasks' && (
            <div>
              {/* Task szűrők */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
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
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  {filteredTasks.map(task => (
                    <li key={task.id} style={{ marginBottom: '12px', padding: '12px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '8px' }}>
                        <input 
                          type="checkbox"
                          checked={task.completed}
                          onChange={() => toggleTask(task.id)}
                        />
                        <span style={{textDecoration: task.completed ? 'line-through' : 'none', flex: 1}}>
                          {task.title}
                        </span>
                        <button onClick={() => deleteTask(task.id)} style={{ padding: '4px 8px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '3px', cursor: 'pointer' }}>
                          🗑️ Törlés
                        </button>
                      </div>
                      
                      {task.description && (
                        <p style={{ margin: '0 0 8px 0', fontSize: '13px', color: '#a1a1a1' }}>{task.description}</p>
                      )}
                      
                      <div style={{ display: 'flex', gap: '12px', fontSize: '12px', color: '#7a7a7a' }}>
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
              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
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
        <div class="bg-mauve-700 opacity-75 min-h-full items-center justify-center p-8 rounded-lg">
          <h1 class="font-sans text-5xl">Új {newItem.type === 'task' ? 'feladat' : 'teendő'}</h1>
          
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
              <hr class="my-2 border-gray-600" />
              <label>Cím</label>
              <br/>
               
              <input
                class="w-3/4 rounded-md border border-gray-300 bg-mauve-900 text-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                type="text"
                value={newItem.title}
                onChange={(e) => setNewItem({...newItem, title: e.target.value})}
                placeholder="Pl. Bevásárlás"
                required
              />
            </div>
            <hr class="my-2 border-gray-600" />
            {/* Leírás */}
            <div>
              <label>Leírás (opcionális)</label>
              <br/>
              <textarea
              class="w-3/4 h-50 rounded-md border border-gray-300 bg-mauve-900 text-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={newItem.description}
                onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                placeholder="Részletek..."
                rows="3"
              />
            </div>

            {/* Határidő (csak tasknál) */}
            {newItem.type === 'task' && (
              <div class="w-3/4 bg-gray-800 p-4 rounded-md">
                <label>Határidő (opcionális)</label>
                <input
                  type="datetime-local"
                  value={newItem.due_date}
                  onChange={(e) => setNewItem({...newItem, due_date: e.target.value})}
                />
              </div>
            )}

            {/* Prioritás */}
            <div class="w-3/4 bg-gray-800 p-4 rounded-md">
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
            <div class="w-3/4 bg-gray-800 p-4 rounded-md">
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
              <button type="button" onClick={() => setActiveTab('tasks')} style={{ padding: '8px 16px', backgroundColor: '#6b7280', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Mégse
              </button>
              <button type="submit" style={{ padding: '8px 16px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                Mentés
              </button>
            </div>
          </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}