import crypto from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "zz_roadtrip_admin";
const ADMIN_SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 hari

function getAdminConfig() {
  const username = process.env.ADMIN_USERNAME?.trim() || "nadip";
  const password = process.env.ADMIN_PASSWORD?.trim() || "nadip123";
  const secret =
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    `zz-roadtrip-admin-secret:${username}:${password}`;
  return { username, password, secret };
}

function signToken(payload: string, secret: string): string {
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

function verifyToken(token: string, secret: string): boolean {
  const lastDot = token.lastIndexOf(".");
  if (lastDot <= 0) return false;
  const payload = token.slice(0, lastDot);
  const providedSig = token.slice(lastDot + 1);
  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  if (providedSig.length !== expectedSig.length) return false;
  return crypto.timingSafeEqual(
    Buffer.from(providedSig),
    Buffer.from(expectedSig)
  );
}

export function verifyAdminCredentials(
  username: string,
  password: string
): boolean {
  const config = getAdminConfig();
  const u1 = Buffer.from(username.trim());
  const u2 = Buffer.from(config.username);
  const p1 = Buffer.from(password);
  const p2 = Buffer.from(config.password);
  if (u1.length !== u2.length || p1.length !== p2.length) return false;
  return crypto.timingSafeEqual(u1, u2) && crypto.timingSafeEqual(p1, p2);
}

export async function setAdminSessionCookie(): Promise<void> {
  const config = getAdminConfig();
  const payload = `${config.username}:${Date.now()}`;
  const signed = signToken(payload, config.secret);
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, signed, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE,
  });
}

export async function clearAdminSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;
  const config = getAdminConfig();
  return verifyToken(token, config.secret);
}
