// Import React hooks and the form-event type used by this component.
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
// Load component-specific styles.
import './App.css'

// Define the three status values the UI supports.
type TaskStatus = 'Pending' | 'In Progress' | 'Completed'

// Describe the shape of a task returned by the API.
type Task = {
  // Unique database identifier.
  id: number
  // Text entered for the task.
  title: string
  // Current user-facing status.
  status: TaskStatus
  // ISO timestamp recorded when the task was created.
  created_at: string
}

// Define the main task manager component.
function App() {
  // Store the list of tasks loaded from the backend.
  const [tasks, setTasks] = useState<Task[]>([])
  // Store the text currently entered in the add-task form.
  const [title, setTitle] = useState('')
  // Store any user-visible error message.
  const [error, setError] = useState('')
  // Track whether the initial task list is still loading.
  const [loading, setLoading] = useState(true)

  // Fetch the latest tasks from the API.
  const loadTasks = async () => {
    try {
      // Request the task collection from the backend.
      const response = await fetch('/api/tasks')
      // Throw when the API returns a non-success status.
      if (!response.ok) throw new Error('Failed to load tasks')
      // Parse and store the returned task array.
      setTasks(await response.json())
      // Clear an earlier error after a successful load.
      setError('')
    } catch {
      // Display a connection error if loading fails.
      setError('Could not connect to the backend.')
    } finally {
      // End loading regardless of whether the request succeeded.
      setLoading(false)
    }
  }

  // Load tasks once after the component is mounted.
  useEffect(() => {
    // Defer the initial request until after React finishes mounting.
    const initialLoad = window.setTimeout(() => {
      void loadTasks()
    }, 0)
    // Cancel the deferred request if the component unmounts first.
    return () => window.clearTimeout(initialLoad)
  }, [])

  // Create a task when the form is submitted.
  const addTask = async (event: FormEvent) => {
    // Prevent the browser from refreshing the page.
    event.preventDefault()
    // Do not submit a title containing only whitespace.
    if (!title.trim()) return

    try {
      // Send the new title to the backend using JSON.
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      })
      // Throw when task creation fails.
      if (!response.ok) throw new Error('Failed to add task')
      // Clear the input after a successful creation.
      setTitle('')
      // Reload the list so the newly added task appears.
      await loadTasks()
    } catch {
      // Show a user-facing creation error.
      setError('Could not add the task.')
    }
  }

  // Update a task's status in the backend.
  const updateStatus = async (id: number, status: TaskStatus) => {
    try {
      // Send the selected status to the status-specific endpoint.
      const response = await fetch(`/api/tasks/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      // Throw when the status update fails.
      if (!response.ok) throw new Error('Failed to update status')
      // Reload tasks to reflect the updated status.
      await loadTasks()
    } catch {
      // Show a user-facing status error.
      setError('Could not update the task status.')
    }
  }

  // Delete a task from the backend.
  const deleteTask = async (id: number) => {
    try {
      // Send a DELETE request to the task-specific endpoint.
      const response = await fetch(`/api/tasks/${id}`, { method: 'DELETE' })
      // Throw when task deletion fails.
      if (!response.ok) throw new Error('Failed to delete task')
      // Reload tasks to remove the deleted row from the UI.
      await loadTasks()
    } catch {
      // Show a user-facing deletion error.
      setError('Could not delete the task.')
    }
  }

  // Count completed tasks for the progress summary.
  const completed = tasks.filter((task) => task.status === 'Completed').length

  // Render the task manager interface.
  return (
    // Use a full-page main element as the page wrapper.
    <main className="task-page">
      {/* Use a centered card to contain the application. */}
      <section className="task-card">
        {/* Show the workspace title and progress. */}
        <header>
          {/* Show a small workspace label. */}
          <p className="eyebrow">STUDENT WORKSPACE</p>
          {/* Show the application heading. */}
          <h1>Task Manager</h1>
          {/* Calculate and display completed/total task counts. */}
          <p className="summary">{completed} of {tasks.length} tasks completed</p>
        </header>

        {/* Render the form that creates tasks. */}
        <form className="task-form" onSubmit={addTask}>
          {/* Bind the input to the title state and update it on every keystroke. */}
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What needs to be done?"
            aria-label="Task title"
          />
          {/* Disable submission when no task title is available. */}
          <button type="submit" disabled={!title.trim()}>Add Task</button>
        </form>

        {/* Render an accessible alert only when an error exists. */}
        {error && <p className="error" role="alert">{error}</p>}

        {/* Choose one of three list states: loading, empty, or populated. */}
        {loading ? (
          // Display the loading state.
          <p className="empty">Loading tasks...</p>
        ) : tasks.length === 0 ? (
          // Prompt the user to add the first task.
          <p className="empty">No tasks yet. Add your first task above.</p>
        ) : (
          // Render the task collection.
          <ul className="task-list">
            {/* Create one list item for every task. */}
            {tasks.map((task) => (
              // Assign a status-based class and a stable React key.
              <li
                className={`task-item status-${task.status.toLowerCase().replaceAll(' ', '-')}`}
                key={task.id}
              >
                {/* Display the status indicator and task title. */}
                <div className="task-title">
                  {/* Render the status-colored dot. */}
                  <span className="status-dot" />
                  {/* Display the task title text. */}
                  <strong>{task.title}</strong>
                </div>
                {/* Render controls for changing or deleting the task. */}
                <div className="task-actions">
                  {/* Allow the user to select a new status. */}
                  <select
                    value={task.status}
                    onChange={(event) => updateStatus(task.id, event.target.value as TaskStatus)}
                    aria-label={`Status for ${task.title}`}
                  >
                    {/* Offer pending as a status option. */}
                    <option>Pending</option>
                    {/* Offer in-progress as a status option. */}
                    <option>In Progress</option>
                    {/* Offer completed as a status option. */}
                    <option>Completed</option>
                  </select>
                  {/* Delete this task when the button is clicked. */}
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

// Export the component for use in the React entry point.
export default App
