export function validateEmail(email: string) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function validatePassword(password: string) {
  return typeof password === "string" && password.trim().length >= 8;
}

export function validateTitle(title: string) {
  const normalized = String(title).trim();
  return normalized.length > 0 && normalized.length <= 180;
}
