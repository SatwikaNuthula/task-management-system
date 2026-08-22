import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const API_URL = "http://localhost:5000/api";

function Dashboard() {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Newest");

  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem("darkMode") === "true";
  });

  const [userName, setUserName] = useState("User");

  // --------------------------------------------------
  // DARK MODE
  // --------------------------------------------------

  useEffect(() => {
    document.body.classList.toggle("dark", darkMode);
    localStorage.setItem("darkMode", darkMode);
  }, [darkMode]);

  // --------------------------------------------------
  // GET USER
  // --------------------------------------------------

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (storedUser) {
      try {
        const user = JSON.parse(storedUser);

        setUserName(
          user.name ||
            user.username ||
            user.email?.split("@")[0] ||
            "User"
        );
      } catch {
        setUserName("User");
      }
    }
  }, []);

  // --------------------------------------------------
  // FETCH TASKS
  // --------------------------------------------------

  const fetchTasks = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await axios.get(`${API_URL}/tasks`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Prevent tasks.filter is not a function
      if (Array.isArray(response.data)) {
        setTasks(response.data);
      } else if (Array.isArray(response.data.tasks)) {
        setTasks(response.data.tasks);
      } else {
        setTasks([]);
      }
    } catch (error) {
      console.error("Error fetching tasks:", error);

      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
      }

      setTasks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // --------------------------------------------------
  // LOGOUT
  // --------------------------------------------------

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // --------------------------------------------------
  // DELETE TASK
  // --------------------------------------------------

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      const token = localStorage.getItem("token");

      await axios.delete(`${API_URL}/tasks/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTasks((prevTasks) =>
        prevTasks.filter((task) => task._id !== id)
      );
    } catch (error) {
      console.error("Error deleting task:", error);
      alert("Unable to delete task.");
    }
  };

  // --------------------------------------------------
  // COMPLETE TASK
  // --------------------------------------------------

  const handleComplete = async (task) => {
    try {
      const token = localStorage.getItem("token");

      const newStatus =
        task.status === "Done" ? "Todo" : "Done";

      const response = await axios.put(
        `${API_URL}/tasks/${task._id}`,
        {
          ...task,
          status: newStatus,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedTask = response.data.task || response.data;

      setTasks((prevTasks) =>
        prevTasks.map((item) =>
          item._id === task._id ? updatedTask : item
        )
      );
    } catch (error) {
      console.error("Error updating task:", error);
      alert("Unable to update task.");
    }
  };

  // --------------------------------------------------
  // STATISTICS
  // --------------------------------------------------

  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    (task) =>
      String(task.status || "").toLowerCase() === "done"
  ).length;

  const pendingTasks = totalTasks - completedTasks;

  const completionPercentage =
    totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

  const todoTasks = tasks.filter(
    (task) =>
      String(task.status || "").toLowerCase() === "todo"
  ).length;

  const inProgressTasks = tasks.filter(
    (task) =>
      String(task.status || "").toLowerCase() ===
      "in progress"
  ).length;

  const highPriorityTasks = tasks.filter(
    (task) =>
      String(task.priority || "").toLowerCase() === "high"
  ).length;

  // --------------------------------------------------
  // FILTER + SEARCH + SORT
  // --------------------------------------------------

  const filteredTasks = useMemo(() => {
    let result = Array.isArray(tasks) ? [...tasks] : [];

    // Search
    if (search.trim()) {
      const searchText = search.toLowerCase();

      result = result.filter((task) =>
        String(task.title || "")
          .toLowerCase()
          .includes(searchText)
      );
    }

    // Status
    if (statusFilter !== "All") {
      result = result.filter(
        (task) =>
          String(task.status || "").toLowerCase() ===
          statusFilter.toLowerCase()
      );
    }

    // Priority
    if (priorityFilter !== "All") {
      result = result.filter(
        (task) =>
          String(task.priority || "").toLowerCase() ===
          priorityFilter.toLowerCase()
      );
    }

    // Sorting
    if (sortBy === "Newest") {
      result.sort(
        (a, b) =>
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
      );
    }

    if (sortBy === "Oldest") {
      result.sort(
        (a, b) =>
          new Date(a.createdAt || 0) -
          new Date(b.createdAt || 0)
      );
    }

    if (sortBy === "Due Date") {
      result.sort(
        (a, b) =>
          new Date(a.dueDate || 0) -
          new Date(b.dueDate || 0)
      );
    }

    if (sortBy === "Priority") {
      const priorityOrder = {
        high: 1,
        medium: 2,
        low: 3,
      };

      result.sort(
        (a, b) =>
          (priorityOrder[
            String(a.priority || "").toLowerCase()
          ] || 4) -
          (priorityOrder[
            String(b.priority || "").toLowerCase()
          ] || 4)
      );
    }

    return result;
  }, [
    tasks,
    search,
    statusFilter,
    priorityFilter,
    sortBy,
  ]);

  // --------------------------------------------------
  // DATE FORMAT
  // --------------------------------------------------

  const formatDate = (date) => {
    if (!date) return "No due date";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "No due date";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // --------------------------------------------------
  // STATUS CLASS
  // --------------------------------------------------

  const getStatusClass = (status) => {
    const value = String(status || "").toLowerCase();

    if (value === "done") return "status-done";
    if (value === "in progress") return "status-progress";

    return "status-todo";
  };

  // --------------------------------------------------
  // PRIORITY CLASS
  // --------------------------------------------------

  const getPriorityClass = (priority) => {
    const value = String(priority || "").toLowerCase();

    if (value === "high") return "priority-high";
    if (value === "medium") return "priority-medium";

    return "priority-low";
  };

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <div className="dashboard-page">

      {/* ================= NAVBAR ================= */}

      <nav className="dashboard-navbar">

        <div className="brand-section">
          <div className="brand-logo">
            ✓
          </div>

          <div>
            <h1>Task Tracker</h1>
            <p>Stay organized. Get things done.</p>
          </div>
        </div>

        <div className="navbar-right">

          <div className="user-info">
            <div className="user-avatar">
              {userName.charAt(0).toUpperCase()}
            </div>

            <div className="user-text">
              <span>Welcome back</span>
              <strong>{userName}</strong>
            </div>
          </div>

          <button
            className="theme-button"
            onClick={() => setDarkMode(!darkMode)}
          >
            {darkMode ? "☀️ Light" : "🌙 Dark"}
          </button>

          <button
            className="logout-button"
            onClick={handleLogout}
          >
            Logout
          </button>

        </div>
      </nav>

      {/* ================= MAIN ================= */}

      <main className="dashboard-container">

        {/* ================= STAT CARDS ================= */}

        <section className="stats-grid">

          <div className="stat-card total-card">
            <div className="stat-icon">📋</div>

            <div className="stat-content">
              <span>Total Tasks</span>
              <strong>{totalTasks}</strong>
              <small>All your tasks</small>
            </div>

            <div className="stat-decoration"></div>
          </div>

          <div className="stat-card completed-card">
            <div className="stat-icon">✓</div>

            <div className="stat-content">
              <span>Completed</span>
              <strong>{completedTasks}</strong>
              <small>Tasks finished</small>
            </div>

            <div className="stat-decoration"></div>
          </div>

          <div className="stat-card pending-card">
            <div className="stat-icon">⏳</div>

            <div className="stat-content">
              <span>Pending</span>
              <strong>{pendingTasks}</strong>
              <small>Need your attention</small>
            </div>

            <div className="stat-decoration"></div>
          </div>

          <div className="stat-card completion-card">
            <div className="stat-icon">📊</div>

            <div className="stat-content">
              <span>Completion</span>
              <strong>{completionPercentage}%</strong>
              <small>Overall progress</small>
            </div>

            <div className="stat-decoration"></div>
          </div>

        </section>

        {/* ================= PROGRESS ================= */}

        <section className="progress-card">

          <div className="section-heading">
            <div>
              <h3>Overall Progress</h3>
              <p>
                {completedTasks} of {totalTasks} tasks completed
              </p>
            </div>

            <strong>{completionPercentage}%</strong>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${completionPercentage}%`,
              }}
            ></div>
          </div>

        </section>

        {/* ================= QUICK OVERVIEW ================= */}

        <section className="overview-card">

          <div className="overview-heading">
            <div>
              <h3>Quick Overview</h3>
              <p>Your current task distribution</p>
            </div>

            <div className="overview-icon">
              📈
            </div>
          </div>

          <div className="overview-grid">

            <div className="overview-item">
              <span className="overview-dot todo-dot"></span>
              <div>
                <strong>{todoTasks}</strong>
                <small>To Do</small>
              </div>
            </div>

            <div className="overview-item">
              <span className="overview-dot progress-dot"></span>
              <div>
                <strong>{inProgressTasks}</strong>
                <small>In Progress</small>
              </div>
            </div>

            <div className="overview-item">
              <span className="overview-dot completed-dot"></span>
              <div>
                <strong>{completedTasks}</strong>
                <small>Completed</small>
              </div>
            </div>

            <div className="overview-item">
              <span className="overview-dot high-dot"></span>
              <div>
                <strong>{highPriorityTasks}</strong>
                <small>High Priority</small>
              </div>
            </div>

          </div>

        </section>

        {/* ================= TASK HEADER ================= */}

        <section className="tasks-section">

          <div className="tasks-heading">

            <div>
              <div className="title-with-count">
                <h2>My Tasks</h2>
                <span>{filteredTasks.length}</span>
              </div>

              <p>
                Create, manage and track your tasks in one place.
              </p>
            </div>

            <button
              className="create-task-button"
              onClick={() => navigate("/create-task")}
            >
              <span>＋</span>
              Create Task
            </button>

          </div>

          {/* ================= FILTERS ================= */}

          <div className="filters-card">

            <div className="search-box">
              <span>⌕</span>

              <input
                type="text"
                placeholder="Search tasks by title..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />

              {search && (
                <button
                  className="clear-search"
                  onClick={() => setSearch("")}
                >
                  ×
                </button>
              )}
            </div>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value)
              }
            >
              <option value="All">All Status</option>
              <option value="Todo">To Do</option>
              <option value="In Progress">
                In Progress
              </option>
              <option value="Done">Completed</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) =>
                setPriorityFilter(e.target.value)
              }
            >
              <option value="All">All Priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value)
              }
            >
              <option value="Newest">Newest</option>
              <option value="Oldest">Oldest</option>
              <option value="Due Date">Due Date</option>
              <option value="Priority">Priority</option>
            </select>

          </div>

          {/* ================= TASK LIST ================= */}

          <div className="task-list">

            {loading ? (
              <div className="loading-card">
                <div className="spinner"></div>
                <h3>Loading your tasks...</h3>
                <p>Please wait a moment.</p>
              </div>
            ) : filteredTasks.length === 0 ? (

              <div className="empty-card">
                <div className="empty-icon">
                  📝
                </div>

                <h3>
                  {tasks.length === 0
                    ? "No tasks yet"
                    : "No matching tasks"}
                </h3>

                <p>
                  {tasks.length === 0
                    ? "Create your first task and start getting things done."
                    : "Try changing your search or filters."}
                </p>

                {tasks.length === 0 && (
                  <button
                    className="create-task-button"
                    onClick={() =>
                      navigate("/create-task")
                    }
                  >
                    ＋ Create Your First Task
                  </button>
                )}
              </div>

            ) : (

              filteredTasks.map((task) => (

                <article
                  className="task-card"
                  key={task._id}
                >

                  <div className="task-main">

                    <div className="task-top">

                      <div>
                        <h3
                          className={
                            String(task.status || "")
                              .toLowerCase() ===
                            "done"
                              ? "task-completed"
                              : ""
                          }
                        >
                          {task.title}
                        </h3>

                        <div className="task-badges">

                          <span
                            className={`priority-badge ${getPriorityClass(
                              task.priority
                            )}`}
                          >
                            {task.priority ||
                              "Low"}
                          </span>

                          <span
                            className={`status-badge ${getStatusClass(
                              task.status
                            )}`}
                          >
                            {task.status ||
                              "Todo"}
                          </span>

                        </div>
                      </div>

                    </div>

                    <p className="task-description">
                      {task.description ||
                        "No description provided."}
                    </p>

                    <div className="task-meta">

                      <span>
                        📅 Due:{" "}
                        <strong>
                          {formatDate(
                            task.dueDate
                          )}
                        </strong>
                      </span>

                      <span>
                        🕐 Created:{" "}
                        <strong>
                          {formatDate(
                            task.createdAt
                          )}
                        </strong>
                      </span>

                    </div>

                  </div>

                  <div className="task-actions">

                    <button
                      className="edit-button"
                      onClick={() =>
                        navigate(
                          `/edit-task/${task._id}`
                        )
                      }
                    >
                      ✏️ Edit
                    </button>

                    <button
                      className="complete-button"
                      onClick={() =>
                        handleComplete(task)
                      }
                    >
                      {String(
                        task.status || ""
                      ).toLowerCase() === "done"
                        ? "↩️ Undo"
                        : "✓ Complete"}
                    </button>

                    <button
                      className="delete-button"
                      onClick={() =>
                        handleDelete(task._id)
                      }
                    >
                      🗑️ Delete
                    </button>

                  </div>

                </article>

              ))

            )}

          </div>

        </section>

      </main>

      {/* ================= FOOTER ================= */}

      <footer className="dashboard-footer">
        <div>
          <strong>Task Tracker</strong>
          <span> · Stay productive and organized.</span>
        </div>

        <span>
          © {new Date().getFullYear()} Task Tracker
        </span>
      </footer>

    </div>
  );
}

export default Dashboard;