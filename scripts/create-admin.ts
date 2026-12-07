
import { loadEnvConfig } from "@next/env";
import bcrypt from "bcryptjs";
import { createInterface } from "readline/promises";
import { stdin as input, stdout as output } from "process";

async function main() {
  const rl = createInterface({ input, output });

  let db: typeof import("../src/lib/db").db | undefined;

  try {
    // Đọc cấu hình từ .env.local
    loadEnvConfig(process.cwd());

    // Kết nối PostgreSQL sau khi đã nạp biến môi trường
    const database = await import("../src/lib/db");
    db = database.db;

    console.log("\n===== TAO TAI KHOAN ADMIN =====\n");

    const fullName = (await rl.question("Ho va ten: ")).trim();
    const email = (await rl.question("Email: ")).trim().toLowerCase();
    const password = await rl.question("Mat khau: ");

    if (!fullName || !email || password.length < 8) {
      throw new Error("Thong tin khong hop le. Mat khau toi thieu 8 ky tu.");
    }

    const existing = await db.query("SELECT id FROM users LIMIT 1");

    if (existing.rows.length > 0) {
      throw new Error("Da co tai khoan trong he thong.");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await db.query(
      `INSERT INTO users (full_name, email, password_hash, role)
       VALUES ($1, $2, $3, 'admin')`,
      [fullName, email, passwordHash]
    );

    console.log("\nTao tai khoan Admin thanh cong!");
    console.log("Email:", email);
  } catch (error) {
    console.error("\nKhong the tao tai khoan:", error);
    process.exitCode = 1;
  } finally {
    rl.close();
    if (db) await db.end();
  }
}

main();
