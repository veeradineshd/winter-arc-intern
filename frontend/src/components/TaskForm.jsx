function TaskForm({
  editing,
  formData,
  onCancel,
  onChange,
  onSubmit,
  saving,
}) {
  return (
    <form className="task-form" onSubmit={onSubmit}>
      <label>
        Task title
        <input
          autoComplete="off"
          maxLength="100"
          name="title"
          onChange={onChange}
          placeholder="Enter task title"
          required
          value={formData.title}
        />
      </label>

      <label>
        Description
        <textarea
          maxLength="500"
          name="description"
          onChange={onChange}
          placeholder="Enter task description"
          rows="4"
          value={formData.description}
        />
      </label>

      <div className="task-form-options">
        <label>
          Priority
          <select name="priority" onChange={onChange} value={formData.priority}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>

        <label>
          Status
          <select name="status" onChange={onChange} value={formData.status}>
            <option value="pending">Pending</option>
            <option value="in-progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
        </label>
      </div>

      <div className="task-form-actions">
        <button className="button" disabled={saving} type="submit">
          {saving ? 'Saving...' : editing ? 'Update task' : 'Add task'}
        </button>
        {editing && (
          <button
            className="button button-secondary"
            disabled={saving}
            onClick={onCancel}
            type="button"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

export default TaskForm
