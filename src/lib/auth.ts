
import { cookies } from "next/headers";
import { createHash, randomBytes } from "crypto";
import { db } from "@/lib/db";

const COOKIE_NAME = "pa_english_session";
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000;

export type AuthUser = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: "admin" | "teacher" | "student";
};

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

// Tạo phiên đăng nhập
export async function createSession(userId: string | number) {
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DURATION);

  await db.query(
    `INSERT INTO sessions (user_id, token_hash, expires_at)
     VALUES ($1, $2, $3)`,
    [userId, tokenHash, expiresAt]
  );

  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

// Lấy thông tin người đang đăng nhập
export async function getCurrentUser(): Promise<AuthUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) return null;

  const tokenHash = hashToken(token);

  const result = await db.query(
    `SELECT users.id, users.full_name, users.email,
            users.phone, users.role
     FROM sessions
     INNER JOIN users ON users.id = sessions.user_id
     LEFT JOIN teacher_profiles
       ON teacher_profiles.user_id = users.id
     WHERE sessions.token_hash = $1
       AND sessions.expires_at > NOW()
       AND users.is_active = TRUE
       AND (
         users.role <> 'teacher'
         OR teacher_profiles.approval_status = 'approved'
       )
     LIMIT 1`,
    [tokenHash]
  );

  if (result.rows.length === 0) return null;

  return {
    ...result.rows[0],
    id: String(result.rows[0].id),
  };
}

// Đăng xuất
export async function deleteSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (token) {
    await db.query(
      "DELETE FROM sessions WHERE token_hash = $1",
      [hashToken(token)]
    );
  }

  cookieStore.delete(COOKIE_NAME);
}
