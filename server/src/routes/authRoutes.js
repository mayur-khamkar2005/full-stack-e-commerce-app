import express from "express";
import {
  getCurrentUser,
  getWishlist,
  loginUser,
  registerUser,
  toggleWishlist,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { loginValidation, registerValidation } from "../utils/validators.js";

const router = express.Router();

router.post("/register", registerValidation, validateRequest, registerUser);
router.post("/login", loginValidation, validateRequest, loginUser);
router.get("/me", protect, getCurrentUser);
router.get("/wishlist", protect, getWishlist);
router.post("/wishlist/:productId", protect, toggleWishlist);

export { router as authRoutes };

