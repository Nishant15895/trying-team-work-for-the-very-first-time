import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import './App.css'

type TaskStatus = 'Pending' | 'In Progress' | 'Completed'

type Task = {
  id: number
  title: string
  status: TaskStatus
  created_at: string
}

function App() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  const loadTasks = async () => {
    try {
      const response = await fetch('/api/tasks')
      if (!response.ok) throw new Error('Failed to load tasks')
      setTasks(await response.json())
      setError('')
    } catch {
      setError('Could not connect to the backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTasks()
  }, [])

  const addTask = async (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim()) return

    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      })
      if (!response.ok) throw new Error('Failed to add task')
      setTitle('')
      await loadTasks()
    } catch {
      setError('Could not add the task.')
    }
  }

  const updateStatus = async (id: number, status: TaskStatus) => {
    try {
      const response = await fetch(`/api/tasks/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      if (!response.ok) throw new Error('Failed to update status')
      await loadTasks()
    } catch {
      setError('Could not update the task status.')
    }
  }

  const deleteTask = async (id: number) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
      if (!response.ok) throw new Error('Failed to delete task')
      await loadTasks()
    } catch {
      setError('Could not delete the task.')
    }
  }

  const completed = tasks.filter((task) => task.status === 'Completed').length

  return (
    <main className="task-page">
      <section className="task-card">
        <header>
          <p className="eyebrow">STUDENT WORKSPACE</p>
          <h1>Task Manager</h1>
          <p className="summary">{completed} of {tasks.length} tasks completed</p>
        </header>

        <form className="task-form" onSubmit={addTask}>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What needs to be done?"
            aria-label="Task title"
          />
          <button type="submit" disabled={!title.trim()}>Add Task</button>
        </form>

        {error && <p className="error" role="alert">{error}</p>}

        {loading ? (
          <p className="empty">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          <p className="empty">No tasks yet. Add your first task above.</p>
        ) : (
          <ul className="task-list">
            {tasks.map((task) => (
              <li
                className={`task-item status-${task.status.toLowerCase().replaceAll(' ', '-')}`}
                key={task.id}
              >
                <div className="task-title">
                  <span className="status-dot" />
                  <strong>{task.title}</strong>
                </div>
                <div className="task-actions">
                  <select
                    value={task.status}
                    onChange={(event) => updateStatus(task.id, event.target.value as TaskStatus)}
                    aria-label={`Status for ${task.title}`}
                  >
                    <option>Pending</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>
                  <button className="delete-button" type="button" onClick={() => deleteTask(task.id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default App
