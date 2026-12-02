import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import TaskForm from '../components/TaskForm.jsx'
import TaskList from '../components/TaskList.jsx'
import api from '../services/api.js'

const emptyForm = {
  title: '',
  description: '',
  priority: 'low',
  status: 'todo',
}

function getErrorMessage(error) {
  if (error.response?.status === 401) {
    return 'Sign in to manage your tasks.'
  }

  return error.response?.data?.error || 'The task request failed. Please try again.'
}

function Tasks() {
  const [tasks, setTasks] = useState([])
  const [formData, setFormData] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    api.get('/tasks')
      .then(({ data }) => {
        if (active) setTasks(data)
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError))
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((current) => ({ ...current, [name]: value }))
  }

  const resetForm = () => {
    setFormData(emptyForm)
    setEditingId(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSaving(true)

    try {
      const response = editingId
        ? await api.put(`/tasks/${editingId}`, formData)
        : await api.post('/tasks', formData)

      setTasks((current) => (
        editingId
          ? current.map((task) => (task._id === editingId ? response.data : task))
          : [response.data, ...current]
      ))
      resetForm()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (task) => {
    setEditingId(task._id)
    setFormData({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      status: task.status,
    })
    setError('')
  }

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return

    setError('')
    try {
      await api.delete(`/tasks/${task._id}`)
      setTasks((current) => current.filter((item) => item._id !== task._id))
      if (editingId === task._id) resetForm()
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    }
  }

  return (
    <main className="container page task-page">
      <h1>Task Management</h1>
      <p>Manage your tasks, priorities, and progress.</p>

      <section aria-labelledby="task-form-title" className="task-panel">
        <h2 id="task-form-title">{editingId ? 'Edit task' : 'Create a task'}</h2>
        <TaskForm
          editing={Boolean(editingId)}
          formData={formData}
          onCancel={resetForm}
          onChange={handleChange}
          onSubmit={handleSubmit}
          saving={saving}
        />
      </section>

      <section aria-labelledby="task-list-title" className="task-results">
        <h2 id="task-list-title">All tasks ({tasks.length})</h2>
        {error && (
          <p className="task-error" role="alert">
            {error}
            {error.startsWith('Sign in') && <> <Link to="/login">Sign in</Link></>}
          </p>
        )}
        {loading ? (
          <p aria-live="polite">Loading tasks...</p>
        ) : (
          <TaskList onDelete={handleDelete} onEdit={handleEdit} tasks={tasks} />
        )}
      </section>
    </main>
  )
}

export default Tasks
