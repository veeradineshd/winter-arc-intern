function TaskList({ onDelete, onEdit, tasks }) {
  if (tasks.length === 0) {
    return <p className="task-empty">No tasks yet. Add one above to get started.</p>
  }

  return (
    <div className="task-list">
      {tasks.map((task) => (
        <article className="task-card" key={task._id}>
          <div className="task-card-heading">
            <h3>{task.title}</h3>
            <span className={`task-status task-status-${task.status}`}>
              {task.status.replace('-', ' ')}
            </span>
          </div>
          {task.description && <p>{task.description}</p>}
          <div className="task-card-footer">
            <span>Priority: {task.priority}</span>
            <div className="task-card-actions">
              <button
                className="task-action"
                onClick={() => onEdit(task)}
                type="button"
              >
                Edit
              </button>
              <button
                className="task-action task-action-delete"
                onClick={() => onDelete(task)}
                type="button"
              >
                Delete
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}

export default TaskList
