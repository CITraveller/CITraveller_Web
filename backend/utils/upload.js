import multer from "multer";
import path from "path";
import fs from "fs";
import sharp from "sharp";
import logger from "./logger.js";

const UPLOAD_DIR = "uploads/";
const MAX_FILE_SIZE = 50 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    cb(null, safeName);
  },
});

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ALLOWED_MIME_TYPES.has(file.mimetype) && ALLOWED_EXTENSIONS.has(ext)) {
    cb(null, true);
  } else {
    const err = new Error("Only JPEG, PNG, and WebP images are allowed.");
    err.statusCode = 400;
    cb(err, false);
  }
}

async function compressImage(filePath) {
  const tmp = filePath + ".tmp";
  try {
    const before = fs.statSync(filePath).size;
    await sharp(filePath)
      .resize(1920, 1080, { fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 75, progressive: true, mozjpeg: true })
      .toFile(tmp);
    const after = fs.statSync(tmp).size;
    fs.renameSync(tmp, filePath);
    logger.info(`Compressed ${path.basename(filePath)}: ${Math.round(before/1024)}KB → ${Math.round(after/1024)}KB`);
  } catch (err) {
    logger.warn(`Image compression failed for ${filePath}: ${err.message}`);
    if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
  }
}

async function compressUploadedFiles(req) {
  const allFiles = [
    ...(req.file ? [req.file] : []),
    ...Object.values(req.files || {}).flat(),
  ];
  await Promise.all(allFiles.map(f => compressImage(f.path)));
}

export const uploadSingle = multer({ storage, fileFilter, limits: { fileSize: MAX_FILE_SIZE, files: 1 } }).single("image");

export const uploadPackageImages = multer({ storage, fileFilter, limits: { fileSize: MAX_FILE_SIZE, files: 5 } }).fields([
  { name: "image",  maxCount: 1 },
  { name: "images", maxCount: 4 },
]);

export const uploadPromoHeroSlides = multer({ storage, fileFilter, limits: { fileSize: MAX_FILE_SIZE, files: 3 } }).fields([
  { name: "hero_slide_0", maxCount: 1 },
  { name: "hero_slide_1", maxCount: 1 },
  { name: "hero_slide_2", maxCount: 1 },
]);

export const uploadDestinationAssets = multer({ storage, fileFilter, limits: { fileSize: MAX_FILE_SIZE, files: 24 } }).fields([
  { name: "image", maxCount: 1 },
  { name: "hero_image", maxCount: 1 },
  { name: "mobile_hero_image", maxCount: 1 },
  { name: "hero_slide_0", maxCount: 1 },
  { name: "hero_slide_1", maxCount: 1 },
  { name: "hero_slide_2", maxCount: 1 },
  { name: "gallery_images", maxCount: 20 },
]);

export const uploadHomeSectionAssets = multer({ storage, fileFilter, limits: { fileSize: MAX_FILE_SIZE, files: 8 } }).fields([
  { name: "image", maxCount: 1 },
  { name: "banner_slide_0", maxCount: 1 },
  { name: "banner_slide_1", maxCount: 1 },
  { name: "banner_slide_2", maxCount: 1 },
  { name: "banner_slide_3", maxCount: 1 },
  { name: "banner_slide_4", maxCount: 1 },
  { name: "banner_slide_5", maxCount: 1 },
]);

export function handleUpload(uploadFn) {
  return (req, res, next) => {
    uploadFn(req, res, async (err) => {
      if (err) {
        logger.warn(`File upload rejected: ${err.message}`);
        const status = err.statusCode || (err.code === "LIMIT_FILE_SIZE" ? 413 : 400);
        const message = err.code === "LIMIT_FILE_SIZE"
          ? `File too large. Maximum allowed size is ${MAX_FILE_SIZE / 1024 / 1024} MB.`
          : err.message || "File upload error.";
        return res.status(status).json({ error: message });
      }
      await compressUploadedFiles(req);
      next();
    });
  };
}
