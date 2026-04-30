import { useEffect, useState } from "react";
import { signOut, useSession, getSession } from "next-auth/react";
import axios from "axios";
import { GetServerSideProps } from "next";

interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

interface HomeProps {
  fallbackTodos: Todo[];
}

export default function Home({ fallbackTodos }: HomeProps) {
  const { data: session, status } = useSession();
  const [todos, setTodos] = useState<Todo[]>(fallbackTodos);
  const [title, setTitle] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (status === "authenticated") {
      fetchTodos();
    }
  }, [status]);

  const fetchTodos = async () => {
    try {
      const response = await axios.get<Todo[]>("/api/todos");
      setTodos(response.data);
    } catch (err) {
      setError("Unable to load todos. Please refresh.");
    }
  };

  const handleAdd = async () => {
    if (!title.trim()) {
      setError("Please enter a task name.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const response = await axios.post<Todo>("/api/todos", { title: title.trim() });
      setTodos((prev) => [response.data, ...prev]);
      setTitle("");
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to add todo.");
    } finally {
      setBusy(false);
    }
  };

  const toggleComplete = async (todo: Todo) => {
    try {
      const response = await axios.patch<Todo>("/api/todos", {
        id: todo.id,
        completed: !todo.completed,
      });
      setTodos((prev) => prev.map((item) => (item.id === todo.id ? response.data : item)));
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to update todo.");
    }
  };

  const removeTodo = async (id: string) => {
    try {
      await axios.delete("/api/todos", { data: { id } });
      setTodos((prev) => prev.filter((item) => item.id !== id));
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to delete todo.");
    }
  };

  const updateTitle = async (todo: Todo) => {
    const newTitle = prompt("Update task title", todo.title)?.trim();
    if (!newTitle || newTitle === todo.title) {
      return;
    }

    try {
      const response = await axios.patch<Todo>("/api/todos", {
        id: todo.id,
        title: newTitle,
      });
      setTodos((prev) => prev.map((item) => (item.id === todo.id ? response.data : item)));
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to rename todo.");
    }
  };

  if (status === "loading") {
    return <div className="min-h-screen bg-slate-50" />;
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-col gap-4 rounded-[2rem] bg-white p-8 shadow-soft sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-slate-500">Personal Todo Application</p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl">Keep every task under control.</h1>
          </div>
          <div className="space-y-3 text-right sm:space-y-0 sm:text-left">
            <p className="text-sm text-slate-600">Signed in as</p>
            <p className="font-medium text-slate-900">{session.user?.email || session.user?.name}</p>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="inline-flex rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Logout
            </button>
          </div>
        </header>

        <section className="rounded-[2rem] bg-white p-8 shadow-soft">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">Your todo list</h2>
              <p className="mt-2 text-sm text-slate-600">Add, update, complete, and delete tasks with full error handling.</p>
            </div>
            <div className="grid w-full gap-3 sm:w-auto sm:grid-cols-1 md:grid-cols-2">
              <input
                type="text"
                placeholder="New task description"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-100"
              />
              <button
                type="button"
                onClick={handleAdd}
                disabled={busy}
                className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy ? "Adding…" : "Add task"}
              </button>
            </div>
          </div>

          {error && <div className="mb-6 rounded-2xl bg-rose-50 px-5 py-4 text-sm text-rose-700">{error}</div>}

          {todos.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-slate-600">
              Your task board is empty. Add a todo to get started.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {todos.map((todo) => (
                <article key={todo.id} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-soft">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm uppercase tracking-[0.2em] text-slate-400">Task</p>
                      <h3 className="mt-3 text-xl font-semibold text-slate-900">{todo.title}</h3>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${todo.completed ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                      {todo.completed ? "Completed" : "Open"}
                    </span>
                  </div>

                  <p className="mt-4 text-sm text-slate-500">Created {new Date(todo.createdAt).toLocaleString()}</p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => toggleComplete(todo)}
                      className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                    >
                      {todo.completed ? "Mark open" : "Mark done"}
                    </button>
                    <button
                      type="button"
                      onClick={() => updateTitle(todo)}
                      className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => removeTodo(todo.id)}
                      className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  const session = await getSession(context);

  if (!session) {
    return {
      redirect: {
        destination: "/login",
        permanent: false,
      },
    };
  }

  return {
    props: {
      fallbackTodos: [],
    },
  };
};
