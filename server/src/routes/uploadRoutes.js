import express from "express";
import multer from "multer";
import {
  acceptedUploadMimeTypes,
  uploadImageAsset,
} from "../controllers/uploadController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 3 * 1024 * 1024,
  },
  fileFilter: (_req, file, callback) => {
    if (acceptedUploadMimeTypes.has(file.mimetype)) {
      callback(null, true);
      return;
    }

    const error = new Error(
      "Only SVG, PNG, JPG, JPEG, and WEBP images are allowed."
    );
    error.statusCode = 400;
    callback(error);
  },
});

router.post(
  "/images",
  protect,
  authorizeRoles("admin"),
  upload.single("file"),
  uploadImageAsset
);
router.post(
  "/svg",
  protect,
  authorizeRoles("admin"),
  upload.single("file"),
  uploadImageAsset
);

export { router as uploadRoutes };
