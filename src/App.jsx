import { useState, useEffect } from 'react'
import './App.css'

const CATEGORIES = ['All', 'Work', 'Personal', 'Study', 'Health', 'Finance', 'Other']
const PRIORITIES = ['high', 'medium', 'low']

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5)
}

function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem('taskflow-tasks')
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('medium')
  const [category, setCategory] = useState('Work')
  const [dueDate, setDueDate] = useState('')

  const [searchQuery, setSearchQuery] = useState('')
  const [filterCategory, setFilterCategory] = useState('All')
  const [filterPriority, setFilterPriority] = useState('all')
  const [filterStatus, setFilterStatus] = useState('all')
  const [sortBy, setSortBy] = useState('newest')

  const [editingTask, setEditingTask] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editPriority, setEditPriority] = useState('medium')
  const [editCategory, setEditCategory] = useState('Work')
  const [editDueDate, setEditDueDate] = useState('')

  // Persist to local storage
  useEffect(() => {
    localStorage.setItem('taskflow-tasks', JSON.stringify(tasks))
  }, [tasks])

  // Add task
  const handleAddTask = (e) => {
    e.preventDefault()
    if (!title.trim()) return

    const newTask = {
      id: generateId(),
      title: title.trim(),
      description: description.trim(),
      priority,
      category,
      dueDate,
      completed: false,
      createdAt: new Date().toISOString()
    }

    setTasks(prev => [newTask, ...prev])
    setTitle('')
    setDescription('')
    setPriority('medium')
    setCategory('Work')
    setDueDate('')
  }

  // Toggle complete
  const toggleComplete = (id) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t))
  }

  // Delete task
  const deleteTask = (id) => {
    setTasks(prev => prev.filter(t => t.id !== id))
  }

  // Open edit modal
  const openEdit = (task) => {
    setEditingTask(task)
    setEditTitle(task.title)
    setEditDescription(task.description)
    setEditPriority(task.priority)
    setEditCategory(task.category)
    setEditDueDate(task.dueDate)
  }

  // Save edit
  const saveEdit = () => {
    if (!editTitle.trim()) return
    setTasks(prev => prev.map(t =>
      t.id === editingTask.id
        ? { ...t, title: editTitle.trim(), description: editDescription.trim(), priority: editPriority, category: editCategory, dueDate: editDueDate }
        : t
    ))
    setEditingTask(null)
  }

  // Filter and sort tasks
  const filteredTasks = tasks
    .filter(t => {
      if (searchQuery && !t.title.toLowerCase().includes(searchQuery.toLowerCase()) && !t.description.toLowerCase().includes(searchQuery.toLowerCase())) return false
      if (filterCategory !== 'All' && t.category !== filterCategory) return false
      if (filterPriority !== 'all' && t.priority !== filterPriority) return false
      if (filterStatus === 'active' && t.completed) return false
      if (filterStatus === 'completed' && !t.completed) return false
      return true
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt)
      if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt)
      if (sortBy === 'priority') {
        const order = { high: 0, medium: 1, low: 2 }
        return order[a.priority] - order[b.priority]
      }
      if (sortBy === 'dueDate') {
        if (!a.dueDate) return 1
        if (!b.dueDate) return -1
        return new Date(a.dueDate) - new Date(b.dueDate)
      }
      return 0
    })

  const totalTasks = tasks.length
  const completedTasks = tasks.filter(t => t.completed).length
  const activeTasks = totalTasks - completedTasks

  const isOverdue = (dateStr) => {
    if (!dateStr) return false
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return new Date(dateStr) < today
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <div className="header-content">
          <h1>Task<span>Flow</span></h1>
          <div className="task-stats">
            <span>Total: {totalTasks}</span>
            <span>Active: {activeTasks}</span>
            <span>Done: {completedTasks}</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="main-container">
        {/* Sidebar - Add Task Form */}
        <aside className="sidebar">
          <form className="add-task-form" onSubmit={handleAddTask}>
            <h2>+ New Task</h2>

            <div className="form-group">
              <label>Title *</label>
              <input
                type="text"
                placeholder="What needs to be done?"
                value={title}
                onChange={e => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                placeholder="Add details..."
                value={description}
                onChange={e => setDescription(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Priority</label>
              <select value={priority} onChange={e => setPriority(e.target.value)}>
                {PRIORITIES.map(p => (
                  <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Category</label>
              <select value={category} onChange={e => setCategory(e.target.value)}>
                {CATEGORIES.filter(c => c !== 'All').map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
              />
            </div>

            <button type="submit" className="btn-add">Add Task</button>
          </form>
        </aside>

        {/* Task Area */}
        <main className="task-area">
          {/* Search and Filters */}
          <div className="controls">
            <div className="search-bar">
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="filters">
              <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)}>
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>
                ))}
              </select>
              <select value={filterPriority} onChange={e => setFilterPriority(e.target.value)}>
                <option value="all">All Priorities</option>
                {PRIORITIES.map(p => (
                  <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                ))}
              </select>
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="completed">Completed</option>
              </select>
              <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="priority">Priority</option>
                <option value="dueDate">Due Date</option>
              </select>
            </div>
          </div>

          {/* Task List */}
          <div className="task-list">
            {filteredTasks.length === 0 ? (
              <div className="empty-state">
                <div className="icon">📋</div>
                <p>{tasks.length === 0 ? 'No tasks yet' : 'No tasks match your filters'}</p>
                <p className="sub">{tasks.length === 0 ? 'Add your first task to get started!' : 'Try adjusting your search or filters'}</p>
              </div>
            ) : (
              filteredTasks.map(task => (
                <div key={task.id} className={`task-card priority-${task.priority} ${task.completed ? 'completed' : ''}`}>
                  <input
                    type="checkbox"
                    className="task-checkbox"
                    checked={task.completed}
                    onChange={() => toggleComplete(task.id)}
                  />
                  <div className="task-content">
                    <div className="task-title">{task.title}</div>
                    {task.description && <div className="task-description">{task.description}</div>}
                    <div className="task-meta">
                      <span className="task-badge badge-category">{task.category}</span>
                      <span className={`task-badge badge-priority-${task.priority}`}>
                        {task.priority.charAt(0).toUpperCase() + task.priority.slice(1)}
                      </span>
                      {task.dueDate && (
                        <span className={`task-badge ${isOverdue(task.dueDate) && !task.completed ? 'badge-overdue' : 'badge-due'}`}>
                          {isOverdue(task.dueDate) && !task.completed ? '⚠ ' : '📅 '}{formatDate(task.dueDate)}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="task-actions">
                    <button className="btn-icon" onClick={() => openEdit(task)} title="Edit">✏️</button>
                    <button className="btn-icon delete" onClick={() => deleteTask(task.id)} title="Delete">🗑️</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </main>
      </div>

      {/* Edit Modal */}
      {editingTask && (
        <div className="modal-overlay" onClick={() => setEditingTask(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Edit Task</h2>

            <div className="form-group">
              <label>Title *</label>
              <input
                type="text"
                value={editTitle}
                onChange={e => setEditTitle(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea
                value={editDescription}
                onChange={e => setEditDescription(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Priority</label>
              <select value={editPriority} onChange={e => setEditPriority(e.target.value)}>
                {PRIORITIES.map(p => (
                  <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Category</label>
              <select value={editCategory} onChange={e => setEditCategory(e.target.value)}>
                {CATEGORIES.filter(c => c !== 'All').map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Due Date</label>
              <input
                type="date"
                value={editDueDate}
                onChange={e => setEditDueDate(e.target.value)}
              />
            </div>

            <div className="modal-actions">
              <button className="btn-cancel" onClick={() => setEditingTask(null)}>Cancel</button>
              <button className="btn-save" onClick={saveEdit}>Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
