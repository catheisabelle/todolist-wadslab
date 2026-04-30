import { NextApiRequest, NextApiResponse } from "next";
import { getSession } from "next-auth/react";
import { validateTitle } from "../../lib/validators";
import {
  deleteTodoForUser,
  getTodosForUser,
  saveTodoForUser,
  updateTodoForUser,
} from "../../lib/store";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getSession({ req });

  if (!session?.user?.email) {
    return res.status(401).json({ message: "Authentication required." });
  }

  const email = session.user.email;

  try {
    if (req.method === "GET") {
      const todos = await getTodosForUser(email);
      return res.status(200).json(todos);
    }

    if (req.method === "POST") {
      const { title } = req.body;
      if (!validateTitle(title)) {
        return res.status(400).json({ message: "Please provide a valid todo title." });
      }
      const todo = await saveTodoForUser(email, title);
      return res.status(201).json(todo);
    }

    if (req.method === "PATCH") {
      const { id, title, completed } = req.body;
      if (!id || typeof id !== "string") {
        return res.status(400).json({ message: "Todo id is required." });
      }
      if (title !== undefined && !validateTitle(title)) {
        return res.status(400).json({ message: "Please provide a valid todo title." });
      }
      const updated = await updateTodoForUser(email, id, { title, completed });
      return res.status(200).json(updated);
    }

    if (req.method === "DELETE") {
      const { id } = req.body;
      if (!id || typeof id !== "string") {
        return res.status(400).json({ message: "Todo id is required." });
      }
      await deleteTodoForUser(email, id);
      return res.status(204).end();
    }

    res.setHeader("Allow", ["GET", "POST", "PATCH", "DELETE"]);
    return res.status(405).json({ message: `Method ${req.method} not allowed.` });
  } catch (error: any) {
    return res.status(500).json({ message: error?.message || "Unable to process request." });
  }
}
