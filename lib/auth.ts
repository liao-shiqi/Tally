import { getLocalDb, type LocalUser } from "@/lib/db/local";
import { hashPassword, randomSaltHex, verifyPassword } from "@/lib/crypto";

const SESSION_KEY = "tally_session";

export type SessionUser = {
  id: string;
  username: string;
};

function readSession(): SessionUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SessionUser;
  } catch {
    return null;
  }
}

function writeSession(user: SessionUser | null) {
  if (typeof window === "undefined") return;
  if (!user) {
    localStorage.removeItem(SESSION_KEY);
    return;
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

export function getSessionUser(): SessionUser | null {
  return readSession();
}

export async function registerUser(username: string, password: string): Promise<SessionUser> {
  const name = username.trim();
  if (!name) throw new Error("请输入用户名");
  if (password.length < 6) throw new Error("密码至少 6 位");

  const db = getLocalDb();
  const existing = await db.users.where("username").equals(name).first();
  if (existing) throw new Error("用户名已存在");

  const salt = randomSaltHex();
  const password_hash = await hashPassword(password, salt);
  const now = new Date().toISOString();
  const user: LocalUser = {
    id: crypto.randomUUID(),
    username: name,
    password_salt: salt,
    password_hash,
    created_at: now,
    updated_at: now,
  };
  await db.users.add(user);
  const session = { id: user.id, username: user.username };
  writeSession(session);
  return session;
}

export async function loginUser(username: string, password: string): Promise<SessionUser> {
  const name = username.trim();
  const db = getLocalDb();
  const user = await db.users.where("username").equals(name).first();
  if (!user) throw new Error("用户名或密码错误");
  const ok = await verifyPassword(password, user.password_salt, user.password_hash);
  if (!ok) throw new Error("用户名或密码错误");
  const session = { id: user.id, username: user.username };
  writeSession(session);
  return session;
}

export function logoutUser() {
  writeSession(null);
}

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  if (newPassword.length < 6) throw new Error("新密码至少 6 位");
  const db = getLocalDb();
  const user = await db.users.get(userId);
  if (!user) throw new Error("用户不存在");
  const ok = await verifyPassword(
    currentPassword,
    user.password_salt,
    user.password_hash
  );
  if (!ok) throw new Error("当前密码不正确");

  const salt = randomSaltHex();
  const password_hash = await hashPassword(newPassword, salt);
  await db.users.update(userId, {
    password_salt: salt,
    password_hash,
    updated_at: new Date().toISOString(),
  });
}

export async function requireUser(): Promise<SessionUser> {
  const session = getSessionUser();
  if (!session) {
    throw new Error("未登录");
  }
  const db = getLocalDb();
  const user = await db.users.get(session.id);
  if (!user) {
    writeSession(null);
    throw new Error("未登录");
  }
  return { id: user.id, username: user.username };
}
