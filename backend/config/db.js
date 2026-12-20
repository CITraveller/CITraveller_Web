import pkg from "pg";
const { Pool } = pkg;

import dotenv from "dotenv";
dotenv.config();

const pool = new Pool({
  user:     String(process.env.DB_USER || "postgres"),
  host:     String(process.env.DB_HOST || "localhost"),
  database: String(process.env.DB_NAME || "CITraveller"),
  password: String(process.env.DB_PASSWORD || ""),
  port:     parseInt(process.env.DB_PORT || "5432"),
  // Production connection settings
  max:             20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Surface connection errors early rather than silently failing
pool.on("error", (err) => {
  // Intentionally not crashing — pool will attempt reconnect
  // The error is logged; use the logger after it is available
  console.error("Unexpected DB pool error:", err.message);
});

export default pool;
