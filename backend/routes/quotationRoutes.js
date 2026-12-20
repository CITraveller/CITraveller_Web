// routes/quotationRoutes.js
import express from "express";
import { requireQuotationAccess } from "../middleware/auth.js";
import {
  getQuotationData,
  pricePreview,
  generateQuotationPdf,
  saveSlabs,
  deletePricingSlab,
} from "../controllers/quotationController.js";

const router = express.Router();

// All quotation routes require admin authentication
router.use(requireQuotationAccess);

// GET  /admin/quotation/package/:id   — fetch package + slabs for the form UI
router.get("/package/:id", getQuotationData);

// POST /admin/quotation/price-preview — live pricing calculation (no PDF)
router.post("/price-preview", pricePreview);

// POST /admin/generate-quotation-pdf  — generate and stream PDF
router.post("/generate-quotation-pdf", generateQuotationPdf);

// POST /admin/quotation/slabs         — save / upsert pricing slabs
router.post("/slabs", saveSlabs);

// DELETE /admin/quotation/slabs/:slabId — remove a slab
router.delete("/slabs/:slabId", deletePricingSlab);

export default router;
