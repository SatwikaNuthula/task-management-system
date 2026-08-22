function TaskCard({
  task,
  onEdit,
  onDelete,
  onComplete
}) {
  return (
    <div className="task-card">
      <div className="task-header">
        <h3>{task.title}</h3>

        <span className={`priority ${task.priority.toLowerCase()}`}>
          {task.priority}
        </span>
      </div>

      <p>{task.description}</p>

      <div className="task-info">
        <span>Status: {task.status}</span>

        <span>
          Due:{" "}
          {new Date(task.dueDate).toLocaleDateString()}
        </span>
      </div>

      <div className="task-actions">
        <button onClick={() => onEdit(task)}>
          Edit
        </button>

        {task.status !== "Done" && (
          <button onClick={() => onComplete(task._id)}>
            Complete
          </button>
        )}

        <button
          className="danger"
          onClick={() => onDelete(task._id)}
        >
          Delete
        </button>
      </div>
    </div>
  );
}

export default TaskCard;