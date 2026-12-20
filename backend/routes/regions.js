import express from "express";
import pool from "../config/db.js";
import logger from "../utils/logger.js";

const router = express.Router();

// =============================================================================
//  GET /  [PUBLIC]
// =============================================================================
router.get("/", async (req, res, next) => {
  try {
    const data = await pool.query(`
      SELECT r.*, COUNT(p.id) AS package_count
      FROM regions r
      LEFT JOIN destinations d ON r.id = d.region_id
      LEFT JOIN packages     p ON d.id = p.destination_id
      GROUP BY r.id
      ORDER BY r.name ASC
    `);
    res.json(data.rows);
  } catch (err) {
    next(err);
  }
});

export default router;
