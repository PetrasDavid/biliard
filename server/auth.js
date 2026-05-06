import crypto from "node:crypto";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.ADMIN_JWT_SECRET || "";
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";

export function assertAuthConfigured() {
  if (!JWT_SECRET || JWT_SECRET.length < 16) {
    throw new Error("Missing/weak ADMIN_JWT_SECRET (min 16 chars).");
  }
  if (!ADMIN_PASSWORD) {
    throw new Error("Missing ADMIN_PASSWORD.");
  }
}

export function login({ username, password }) {
  if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) return null;
  const token = jwt.sign({ sub: "admin" }, JWT_SECRET, { expiresIn: "12h" });
  return token;
}

export function authMiddleware(req, res, next) {
  const h = req.headers.authorization || "";
  const m = /^Bearer (.+)$/.exec(h);
  if (!m) return res.status(401).json({ error: "unauthorized" });
  try {
    jwt.verify(m[1], JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: "unauthorized" });
  }
}

export function newId() {
  return crypto.randomUUID();
}

