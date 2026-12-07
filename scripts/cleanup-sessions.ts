import { config } from "dotenv";
import { Pool } from "pg";

config({ path: ".env.local" });

async function main() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("Không tìm thấy DATABASE_URL trong .env.local");
  }

  const pool = new Pool({ connectionString });

  try {
    const result = await pool.query(
      "DELETE FROM sessions WHERE expires_at <= NOW()"
    );

    console.log(
      `[${new Date().toISOString()}] Đã xóa ${result.rowCount ?? 0} phiên hết hạn.`
    );
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Lỗi dọn phiên đăng nhập:", error);
  process.exitCode = 1;
});
