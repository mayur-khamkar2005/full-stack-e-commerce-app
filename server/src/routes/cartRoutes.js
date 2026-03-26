import express from "express";
import {
  addCartItem,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from "../controllers/cartController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import {
  addCartItemValidation,
  updateCartItemValidation,
} from "../utils/validators.js";

const router = express.Router();

router.use(protect);

router.get("/", getCart);
router.post("/items", addCartItemValidation, validateRequest, addCartItem);
router.patch(
  "/items/:cartItemId",
  updateCartItemValidation,
  validateRequest,
  updateCartItem
);
router.delete("/items/:cartItemId", removeCartItem);
router.delete("/clear", clearCart);

export { router as cartRoutes };
