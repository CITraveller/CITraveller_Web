import express from "express";
import pool from "../config/db.js";
import { requireAdmin } from "../middleware/auth.js";
import { uploadSingle, handleUpload } from "../utils/upload.js";
import logger from "../utils/logger.js";

const router = express.Router();

// =============================================================================
//  POST /add  [ADMIN]
// =============================================================================
router.post("/add", requireAdmin, handleUpload(uploadSingle), async (req, res, next) => {
  try {
    const { title, location, price, description } = req.body;
    if (!title) return res.status(400).json({ error: "Title is required." });

    const image_url = req.file ? req.file.filename : null;
    const newTour = await pool.query(
      "INSERT INTO tours (title, location, price, description, image_url) VALUES ($1,$2,$3,$4,$5) RETURNING *",
      [title, location || null, price ? Number(price) : null, description || null, image_url]
    );
    res.json(newTour.rows[0]);
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  GET /  [PUBLIC]
// =============================================================================
router.get("/", async (req, res, next) => {
  try {
    const { search, minPrice, maxPrice } = req.query;

    let query  = "SELECT * FROM tours WHERE 1=1";
    const values = [];

    if (search) {
      values.push(`%${String(search).slice(0, 100)}%`);
      query += ` AND (title ILIKE $${values.length} OR location ILIKE $${values.length})`;
    }
    if (minPrice && !Number.isNaN(Number(minPrice))) {
      values.push(Number(minPrice));
      query += ` AND price >= $${values.length}`;
    }
    if (maxPrice && !Number.isNaN(Number(maxPrice))) {
      values.push(Number(maxPrice));
      query += ` AND price <= $${values.length}`;
    }

    query += " ORDER BY id DESC";
    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// =============================================================================
//  DELETE /:id  [ADMIN]
// =============================================================================
router.delete("/:id", requireAdmin, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: "Invalid tour id." });

    const result = await pool.query("DELETE FROM tours WHERE id=$1 RETURNING *", [id]);
    if (result.rowCount === 0) return res.status(404).json({ message: "Tour not found." });
    res.json({ message: "Deleted successfully." });
  } catch (err) {
    next(err);
  }
});

export default router;
