import { NextApiRequest, NextApiResponse } from "next";
import bcrypt from "bcryptjs";
import { validateEmail, validatePassword } from "../../lib/validators";
import { createUser, getUserByEmail } from "../../lib/store";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", ["POST"]);
    return res.status(405).json({ message: `Method ${req.method} not allowed.` });
  }

  const { name, email, password } = req.body;

  if (!name || typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ message: "Name is required." });
  }
  if (!validateEmail(email)) {
    return res.status(400).json({ message: "A valid email is required." });
  }
  if (!validatePassword(password)) {
    return res.status(400).json({ message: "Password must be at least 8 characters." });
  }

  const existing = await getUserByEmail(email);
  if (existing) {
    return res.status(409).json({ message: "A user with that email already exists." });
  }

  const hashed = await bcrypt.hash(password, 10);

  await createUser({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    email: email.toLowerCase(),
    name: name.trim(),
    password: hashed,
  });

  return res.status(201).json({ message: "Registration successful. Please sign in." });
}
