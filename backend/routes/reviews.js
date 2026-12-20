import express from "express";
import { body, validationResult } from "express-validator";
import pool from "../config/db.js";
import logger from "../utils/logger.js";

const router = express.Router();

// =============================================================================
//  GET /  [PUBLIC]
// =============================================================================
router.get("/", async (req, res) => {
  try {
    const { search, sort, destinationId, userId } = req.query;

    const values = [];
    const where  = [];

    if (search) {
      where.push(`(r.tour ILIKE $${values.length + 1} OR r.text ILIKE $${values.length + 1})`);
      values.push(`%${String(search).slice(0, 100)}%`);
    }
    if (destinationId && destinationId !== "all") {
      const dId = parseInt(destinationId);
      if (!Number.isNaN(dId)) {
        where.push(`p.destination_id = $${values.length + 1}`);
        values.push(dId);
      }
    }

    const userIdIndex = values.length + 1;
    if (userId) values.push(String(userId).slice(0, 50));

    let sql = `
      SELECT r.*, p.title AS package_title, p.image AS package_image, d.name AS destination_name
      ${userId ? `, EXISTS(SELECT 1 FROM review_interactions WHERE review_id=r.id AND user_id=$${userIdIndex} AND interaction_type='helpful') AS has_helped` : ""}
      ${userId ? `, EXISTS(SELECT 1 FROM review_interactions WHERE review_id=r.id AND user_id=$${userIdIndex} AND interaction_type='report')  AS has_reported` : ""}
      FROM reviews r
      JOIN packages     p ON r.package_id = p.id
      JOIN destinations d ON p.destination_id = d.id
    `;
    if (where.length) sql += " WHERE " + where.join(" AND ");

    const validSorts = { highest: "r.rating DESC", lowest: "r.rating ASC" };
    sql += ` ORDER BY ${validSorts[sort] || "r.created_at DESC"}`;

    const result = await pool.query(sql, values);
    res.json(result.rows);
  } catch (err) {
    logger.error(`Reviews list error: ${err.message}`);
    res.status(500).json({ error: "Server error." });
  }
});

// =============================================================================
//  GET /package/:packageId  [PUBLIC]
// =============================================================================
router.get("/package/:packageId", async (req, res) => {
  try {
    const packageId = parseInt(req.params.packageId);
    if (Number.isNaN(packageId)) return res.status(400).json({ error: "Invalid package id." });

    const { userId } = req.query;
    const sql = `
      SELECT r.*
      ${userId ? `, EXISTS(SELECT 1 FROM review_interactions WHERE review_id=r.id AND user_id=$2 AND interaction_type='helpful') AS has_helped` : ""}
      ${userId ? `, EXISTS(SELECT 1 FROM review_interactions WHERE review_id=r.id AND user_id=$2 AND interaction_type='report')  AS has_reported` : ""}
      FROM reviews r
      WHERE r.package_id = $1
      ORDER BY created_at DESC
    `;
    const values = userId ? [packageId, String(userId).slice(0, 50)] : [packageId];
    const result = await pool.query(sql, values);
    res.json(result.rows);
  } catch (err) {
    logger.error(`Package reviews error: ${err.message}`);
    res.status(500).json({ error: "Server error." });
  }
});

// =============================================================================
//  POST /  [PUBLIC]
// =============================================================================
router.post(
  "/",
  body("package_id").isInt({ min: 1 }).withMessage("Valid package_id is required."),
  body("name").trim().notEmpty().withMessage("Name is required.").isLength({ max: 150 }),
  body("tour").optional({ checkFalsy: true }).trim().isLength({ max: 255 }),
  body("rating").isFloat({ min: 1, max: 5 }).withMessage("Rating must be between 1 and 5."),
  body("text").optional({ checkFalsy: true }).trim().isLength({ max: 3000 }),
  body("user_id").optional({ checkFalsy: true }),

  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: errors.array()[0].msg });
    }
    try {
      const { user_id, package_id, name, tour, rating, text } = req.body;
      const result = await pool.query(
        `INSERT INTO reviews (user_id, package_id, name, tour, rating, text)
         VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
        [user_id || null, parseInt(package_id), name, tour || null, parseFloat(rating), text || null]
      );
      res.json(result.rows[0]);
    } catch (err) {
      logger.error(`Review submit error: ${err.message}`);
      res.status(500).json({ error: "Server error." });
    }
  }
);

// =============================================================================
//  GET /user/:userId  [PUBLIC]
// =============================================================================
router.get("/user/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const result = await pool.query(
      `SELECT r.*, p.title, p.image
       FROM reviews r
       JOIN packages p ON r.package_id = p.id
       WHERE r.user_id = $1
       ORDER BY r.id DESC`,
      [String(userId).slice(0, 50)]
    );
    res.json(result.rows);
  } catch (err) {
    logger.error(`User reviews error: ${err.message}`);
    res.status(500).json({ error: "Server error." });
  }
});

// =============================================================================
//  PATCH /:id/helpful  [PUBLIC]
// =============================================================================
router.patch(
  "/:id/helpful",
  body("userId").notEmpty().withMessage("User ID is required."),

  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

    const client = await pool.connect();
    try {
      const id     = parseInt(req.params.id);
      const userId = String(req.body.userId).slice(0, 50);
      if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid review id." });

      await client.query("BEGIN");
      const check = await client.query(
        "SELECT 1 FROM review_interactions WHERE review_id=$1 AND user_id=$2 AND interaction_type='helpful'",
        [id, userId]
      );
      if (check.rows.length > 0) {
        await client.query("ROLLBACK");
        return res.status(400).json({ error: "Already marked as helpful." });
      }
      await client.query(
        "INSERT INTO review_interactions (review_id, user_id, interaction_type) VALUES ($1,$2,'helpful')",
        [id, userId]
      );
      const result = await client.query(
        "UPDATE reviews SET helpful_count = helpful_count + 1 WHERE id=$1 RETURNING helpful_count",
        [id]
      );
      await client.query("COMMIT");
      res.json(result.rows[0]);
    } catch (err) {
      await client.query("ROLLBACK");
      logger.error(`Review helpful error: ${err.message}`);
      res.status(500).json({ error: "Server error." });
    } finally {
      client.release();
    }
  }
);

// =============================================================================
//  PATCH /:id/report  [PUBLIC]
// =============================================================================
router.patch(
  "/:id/report",
  body("userId").notEmpty().withMessage("User ID is required."),

  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: errors.array()[0].msg });

    const client = await pool.connect();
    try {
      const id     = parseInt(req.params.id);
      const userId = String(req.body.userId).slice(0, 50);
      if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid review id." });

      await client.query("BEGIN");
      const check = await client.query(
        "SELECT 1 FROM review_interactions WHERE review_id=$1 AND user_id=$2 AND interaction_type='report'",
        [id, userId]
      );
      if (check.rows.length > 0) {
        await client.query("ROLLBACK");
        return res.status(400).json({ error: "Already reported." });
      }
      await client.query(
        "INSERT INTO review_interactions (review_id, user_id, interaction_type) VALUES ($1,$2,'report')",
        [id, userId]
      );
      await client.query("UPDATE reviews SET report_count = report_count + 1 WHERE id=$1", [id]);
      await client.query("COMMIT");
      res.json({ message: "Review reported successfully." });
    } catch (err) {
      await client.query("ROLLBACK");
      logger.error(`Review report error: ${err.message}`);
      res.status(500).json({ error: "Server error." });
    } finally {
      client.release();
    }
  }
);

export default router;
