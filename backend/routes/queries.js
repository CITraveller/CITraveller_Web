import express from "express";
import { body, validationResult } from "express-validator";
import pool from "../config/db.js";
import { requireAdmin } from "../middleware/auth.js";
import logger from "../utils/logger.js";

const router = express.Router();

// =============================================================================
//  POST /  [PUBLIC]
// =============================================================================
router.post(
  "/",
  body("name")
    .trim()
    .notEmpty().withMessage("Name is required.")
    .isLength({ max: 100 }),
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required.")
    .isEmail().withMessage("Invalid email format.")
    .normalizeEmail()
    .isLength({ max: 100 }),
  body("phone")
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 20 })
    .matches(/^[+\d\s\-()]*$/).withMessage("Invalid phone format."),
  body("query")
    .trim()
    .notEmpty().withMessage("Query message is required.")
    .isLength({ max: 2000 }),
  body("destination")
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 100 }),

  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }
    try {
      const { name, email, phone, query, destination } = req.body;
      const result = await pool.query(
        `INSERT INTO queries (name, email, phone, query, destination)
         VALUES ($1,$2,$3,$4,$5) RETURNING *`,
        [name, email, phone || null, query, destination || null]
      );
      res.json({ success: true, query: result.rows[0] });
    } catch (err) {
      logger.error(`Query submit error: ${err.message}`);
      res.status(500).json({ error: "Server error." });
    }
  }
);

// =============================================================================
//  GET /  [ADMIN]
// =============================================================================
router.get("/", requireAdmin, async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM queries ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (err) {
    logger.error(`Queries list error: ${err.message}`);
    res.status(500).json({ error: "Server error." });
  }
});

// =============================================================================
//  DELETE /:id  [ADMIN]
// =============================================================================
router.delete("/:id", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid query id." });
    await pool.query("DELETE FROM queries WHERE id=$1", [id]);
    res.json({ success: true });
  } catch (err) {
    logger.error(`Query delete error: ${err.message}`);
    res.status(500).json({ error: "Server error." });
  }
});

// =============================================================================
//  PUT /:id/status  [ADMIN]
// =============================================================================
router.put("/:id/status", requireAdmin, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid query id." });

    const { status } = req.body;
    if (!status || typeof status !== "string" || status.length > 50) {
      return res.status(400).json({ error: "Status is required." });
    }
    await pool.query("UPDATE queries SET status=$1 WHERE id=$2", [status.trim(), id]);
    res.json({ success: true });
  } catch (err) {
    logger.error(`Query status update error: ${err.message}`);
    res.status(500).json({ error: "Server error." });
  }
});

export default router;
