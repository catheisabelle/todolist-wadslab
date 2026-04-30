import fs from "fs/promises";
import path from "path";

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  createdAt: string;
}

export interface UserRecord {
  id: string;
  email: string;
  name: string;
  password: string;
}

const dataDir = path.join(process.cwd(), "data");
const usersPath = path.join(dataDir, "users.json");
const todosPath = path.join(dataDir, "todos.json");

async function ensureDataFiles() {
  try {
    await fs.access(dataDir);
  } catch {
    await fs.mkdir(dataDir, { recursive: true });
  }

  try {
    await fs.access(usersPath);
  } catch {
    await fs.writeFile(usersPath, JSON.stringify([], null, 2), "utf-8");
  }

  try {
    await fs.access(todosPath);
  } catch {
    await fs.writeFile(todosPath, JSON.stringify({}, null, 2), "utf-8");
  }
}

async function readJson<T>(filePath: string, fallback: T): Promise<T> {
  await ensureDataFiles();
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(filePath: string, data: unknown) {
  await ensureDataFiles();
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

export async function getUserByEmail(email: string) {
  const users = await readJson<UserRecord[]>(usersPath, []);
  return users.find((user) => user.email.toLowerCase() === email.toLowerCase()) || null;
}

export async function createUser(record: UserRecord) {
  const users = await readJson<UserRecord[]>(usersPath, []);
  if (users.some((user) => user.email.toLowerCase() === record.email.toLowerCase())) {
    throw new Error("A user with that email already exists.");
  }
  users.push(record);
  await writeJson(usersPath, users);
  return record;
}

export async function getTodosForUser(email: string) {
  const store = await readJson<Record<string, Todo[]>>(todosPath, {});
  return store[email.toLowerCase()] || [];
}

export async function saveTodoForUser(email: string, title: string) {
  const store = await readJson<Record<string, Todo[]>>(todosPath, {});
  const normalized = email.toLowerCase();
  const current = store[normalized] || [];
  const newTodo: Todo = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    title: title.trim(),
    completed: false,
    createdAt: new Date().toISOString(),
  };
  store[normalized] = [newTodo, ...current];
  await writeJson(todosPath, store);
  return newTodo;
}

export async function updateTodoForUser(email: string, id: string, updates: Partial<Pick<Todo, "title" | "completed">>) {
  const normalized = email.toLowerCase();
  const store = await readJson<Record<string, Todo[]>>(todosPath, {});
  const current = store[normalized] || [];
  const todo = current.find((item) => item.id === id);
  if (!todo) {
    throw new Error("Todo item not found.");
  }
  const updated = { ...todo, ...updates };
  store[normalized] = current.map((item) => (item.id === id ? updated : item));
  await writeJson(todosPath, store);
  return updated;
}

export async function deleteTodoForUser(email: string, id: string) {
  const normalized = email.toLowerCase();
  const store = await readJson<Record<string, Todo[]>>(todosPath, {});
  const current = store[normalized] || [];
  const remaining = current.filter((item) => item.id !== id);
  if (remaining.length === current.length) {
    throw new Error("Todo item not found.");
  }
  store[normalized] = remaining;
  await writeJson(todosPath, store);
}
