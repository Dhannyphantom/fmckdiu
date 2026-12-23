import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { db, type Doc } from "./db";
import { can, type Perm } from "./rbac";

const COOKIE = "diu_session";
const MAX_AGE = 60 * 60 * 8;

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s && process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET must be set in production");
  return new TextEncoder().encode(s || "dev-only-insecure-secret-change-me-please-32chars");
}

export const hashPassword = (p: string) => bcrypt.hash(p, 11);
export const verifyPassword = (p: string, h: string) => bcrypt.compare(p, h);

export async function createSession(userId: string) {
  const token = await new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}
export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export type SessionUser = {
  id: string; name: string; email: string; roles: string[]; verified: boolean; status: string;
  designation?: string; institution?: string;
};

export async function getUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    const u = await db.get("users", payload.sub as string);
    if (!u || u.status !== "active") return null;
    return {
      id: u._id, name: u.name, email: u.email, roles: u.roles ?? ["user"], status: u.status,
      verified: u.verificationStatus === "verified", designation: u.designation, institution: u.institution,
    };
  } catch {
    return null;
  }
}

export const publicUser = (u: Doc) => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { passwordHash, resetToken, verifyToken, ...rest } = u;
  return rest;
};

export async function requirePerm(perm: Perm) {
  const u = await getUser();
  if (!u) return { error: "Authentication required", status: 401 as const };
  if (!can(u.roles, perm)) return { error: "You do not have permission to do this", status: 403 as const };
  return { user: u };
}
