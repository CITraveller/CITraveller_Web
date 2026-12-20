import express from "express";
import { body, validationResult } from "express-validator";
import pool from "../config/db.js";
import { requireAdmin } from "../middleware/auth.js";
import logger from "../utils/logger.js";

const router = express.Router();

// =============================================================================
//  POST /subscribe  [PUBLIC]
// =============================================================================
router.post(
  "/subscribe",
  body("email")
    .trim()
    .notEmpty().withMessage("Email is required.")
    .isEmail().withMessage("Invalid email format.")
    .normalizeEmail()
    .isLength({ max: 254 }),

  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    try {
      const { email } = req.body;
      await pool.query("INSERT INTO subscribers (email) VALUES ($1)", [email]);
      res.status(201).json({ message: "Subscribed successfully!" });
    } catch (err) {
      if (err.code === "23505") {
        return res.status(400).json({ message: "You are already subscribed." });
      }
      logger.error(`Newsletter subscribe error: ${err.message}`);
      res.status(500).json({ message: "Subscription failed. Please try again." });
    }
  }
);

// =============================================================================
//  GET /subscribers  [ADMIN]
// =============================================================================
router.get("/subscribers", requireAdmin, async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM subscribers ORDER BY subscribed_at DESC");
    res.json(result.rows);
  } catch (err) {
    logger.error(`Subscribers fetch error: ${err.message}`);
    res.status(500).json({ message: "Failed to fetch subscribers." });
  }
});

export default router;
