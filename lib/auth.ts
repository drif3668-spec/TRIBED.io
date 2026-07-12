import { cookies } from "next/headers";
import { createHmac, randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { sql } from "./db";
import type { AppUser } from "./types";

const SESSION_COOKIE = "tribed_session";
const SESSION_TTL_DAYS = 30;

function getAuthSecret() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 24) {
    throw new Error("AUTH_SECRET must be set to a long random value to manage sessions securely");
  }
  return secret;
}

function hashToken(token: string) {
  return createHmac("sha256", getAuthSecret()).update(token).digest("hex");
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string) {
  if (!hash) return false;
  return bcrypt.compare(password, hash);
}

export async function createSession(
  userId: string,
  meta?: { userAgent?: string | null; ipAddress?: string | null }
) {
  if (!sql) throw new Error("Database is not configured");

  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await sql`
    insert into sessions (user_id, token_hash, user_agent, ip_address, expires_at)
    values (${userId}, ${tokenHash}, ${meta?.userAgent ?? null}, ${meta?.ipAddress ?? null}, ${expiresAt.toISOString()})
  `;

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt
  });
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;

  if (token && sql) {
    try {
      await sql`delete from sessions where token_hash = ${hashToken(token)}`;
    } catch (error) {
      console.error("destroySession: failed to remove session row:", error instanceof Error ? error.message : error);
    }
  }

  store.delete(SESSION_COOKIE);
}

export async function getCurrentUser(): Promise<AppUser | null> {
  if (!sql) return null;

  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const rows = await sql`
      select u.id, u.name, u.email, u.role
      from sessions s
      join users u on u.id = s.user_id
      where s.token_hash = ${hashToken(token)} and s.expires_at > now()
      limit 1
    `;
    if (!rows.length) return null;
    const row = rows[0];
    return {
      id: String(row.id),
      name: String(row.name),
      email: String(row.email),
      role: row.role === "admin" ? "admin" : "client"
    };
  } catch (error) {
    console.error("getCurrentUser: session lookup failed:", error instanceof Error ? error.message : error);
    return null;
  }
}

export async function requireUser(): Promise<AppUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return user;
}

export async function requireAdmin(): Promise<AppUser> {
  const user = await requireUser();
  if (user.role !== "admin") throw new Error("FORBIDDEN");
  return user;
}
