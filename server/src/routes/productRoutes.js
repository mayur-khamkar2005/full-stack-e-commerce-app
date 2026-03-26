import express from "express";
import {
  createProduct,
  deleteProduct,
  getProductByIdentifier,
  getRelatedProductsByIdentifier,
  getProducts,
  getTrendingProductsController,
  updateProduct,
  upsertReview,
} from "../controllers/productController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { productValidation, reviewValidation } from "../utils/validators.js";

const router = express.Router();

router.get("/", getProducts);
router.get("/trending/list", getTrendingProductsController);
router.post(
  "/",
  protect,
  authorizeRoles("admin"),
  productValidation,
  validateRequest,
  createProduct
);
router.post(
  "/:productId/reviews",
  protect,
  reviewValidation,
  validateRequest,
  upsertReview
);
router.get("/:identifier/related", getRelatedProductsByIdentifier);
router.get("/:identifier", getProductByIdentifier);
router.put(
  "/:productId",
  protect,
  authorizeRoles("admin"),
  productValidation,
  validateRequest,
  updateProduct
);
router.delete("/:productId", protect, authorizeRoles("admin"), deleteProduct);

export { router as productRoutes };
