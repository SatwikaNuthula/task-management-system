import { useEffect, useState } from "react";

function TaskForm({ onSubmit, editingTask, onCancel }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    status: "Todo",
    priority: "Medium",
    dueDate: ""
  });

  useEffect(() => {
    if (editingTask) {
      setForm({
        title: editingTask.title,
        description: editingTask.description || "",
        status: editingTask.status,
        priority: editingTask.priority,
        dueDate: editingTask.dueDate
          ? editingTask.dueDate.substring(0, 10)
          : ""
      });
    } else {
      setForm({
        title: "",
        description: "",
        status: "Todo",
        priority: "Medium",
        dueDate: ""
      });
    }
  }, [editingTask]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(form);

    if (!editingTask) {
      setForm({
        title: "",
        description: "",
        status: "Todo",
        priority: "Medium",
        dueDate: ""
      });
    }
  };

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <h2>
        {editingTask ? "Update Task" : "Create Task"}
      </h2>

      <input
        name="title"
        placeholder="Task title"
        value={form.title}
        onChange={handleChange}
        required
      />

      <textarea
        name="description"
        placeholder="Task description"
        value={form.description}
        onChange={handleChange}
      />

      <select
        name="status"
        value={form.status}
        onChange={handleChange}
      >
        <option value="Todo">Todo</option>
        <option value="In Progress">In Progress</option>
        <option value="Done">Done</option>
      </select>

      <select
        name="priority"
        value={form.priority}
        onChange={handleChange}
      >
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
      </select>

      <input
        type="date"
        name="dueDate"
        value={form.dueDate}
        onChange={handleChange}
        required
      />

      <button type="submit">
        {editingTask ? "Update Task" : "Create Task"}
      </button>

      {editingTask && (
        <button
          type="button"
          className="secondary"
          onClick={onCancel}
        >
          Cancel
        </button>
      )}
    </form>
  );
}

export default TaskForm;