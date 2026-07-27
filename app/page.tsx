"use client";
import {  useEffect, useState } from "react";
import "./globals.css";
import "./page.css";
type Status = "To Do" | "In Progress" | "Completed";
type Priority = "Low" | "Medium" | "High";

interface Task {
  id: number;
  title: string;
  description: string;
  priority: Priority;
  deadline: string;
  status: Status;
}

const initialForm = {
  title: "",
  description: "",
  priority: "Medium" as Priority,
  deadline: "",
  status: "To Do" as Status,
};

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [error, setError] = useState("");

  useEffect(() => {
    localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks]);

  function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!form.title.trim() || !form.description.trim() || !form.deadline) {
      setError("Please fill all fields");
      return;
    }

    if (editingId !== null) {
      setTasks(
        tasks.map((task) =>
          task.id === editingId ? { ...task, ...form } : task
        )
      );
      setEditingId(null);
    } else {
      setTasks([...tasks, { id: Date.now(), ...form }]);
    }

    setForm(initialForm);
    setError("");
  }

  function editTask(task: Task) {
    setForm({
      title: task.title,
      description: task.description,
      priority: task.priority,
      deadline: task.deadline,
      status: task.status,
    });

    setEditingId(task.id);
    setError("");
  }

  function deleteTask(id: number) {
    const confirmed = window.confirm("Delete this task?");

    if (confirmed) {
      setTasks(tasks.filter((task) => task.id !== id));
    }
  }

  function changeStatus(id: number, status: Status) {
    setTasks(
      tasks.map((task) =>
        task.id === id ? { ...task, status } : task
      )
    );
  }

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesPriority =
      priorityFilter === "All" || task.priority === priorityFilter;

    return matchesSearch && matchesPriority;
  });

  const statuses: Status[] = ["To Do", "In Progress", "Completed"];

  return (
    <main className="page">
      <h1>Project Task Management Board</h1>

      <form className="task-form" onSubmit={handleSubmit}>
        <input
          placeholder="Task title"
          value={form.title}
          onChange={(e) =>
            setForm({ ...form, title: e.target.value })
          }
        />

        <input
          placeholder="Description"
          value={form.description}
          onChange={(e) =>
            setForm({ ...form, description: e.target.value })
          }
        />

        <select
          value={form.priority}
          onChange={(e) =>
            setForm({
              ...form,
              priority: e.target.value as Priority,
            })
          }
        >
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>

        <input
          type="date"
          value={form.deadline}
          onChange={(e) =>
            setForm({ ...form, deadline: e.target.value })
          }
        />

        <select
          value={form.status}
          onChange={(e) =>
            setForm({
              ...form,
              status: e.target.value as Status,
            })
          }
        >
          <option>To Do</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>

        <button type="submit">
          {editingId !== null ? "Update Task" : "Add Task"}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      <div className="filters">
        <input
          placeholder="Search by title"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
        >
          <option>All</option>
          <option>Low</option>
          <option>Medium</option>
          <option>High</option>
        </select>
      </div>

      <section className="board">
        {statuses.map((status) => {
          const columnTasks = filteredTasks.filter(
            (task) => task.status === status
          );

          return (
            <div className="column" key={status}>
              <h2>
                {status} ({columnTasks.length})
              </h2>

              {columnTasks.length === 0 && (
                <p className="empty">No tasks</p>
              )}

              {columnTasks.map((task) => (
                <article className="task-card" key={task.id}>
                  <h3>{task.title}</h3>
                  <p>{task.description}</p>
                  <p>
                    <strong>Priority:</strong> {task.priority}
                  </p>
                  <p>
                    <strong>Deadline:</strong> {task.deadline}
                  </p>

                  <select
                    value={task.status}
                    onChange={(e) =>
                      changeStatus(
                        task.id,
                        e.target.value as Status
                      )
                    }
                  >
                    <option>To Do</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>

                  <div className="actions">
                    <button
                      className="edit-button"
                      onClick={() => editTask(task)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-button"
                      onClick={() => deleteTask(task.id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          );
        })}
      </section>
    </main>
  );
}