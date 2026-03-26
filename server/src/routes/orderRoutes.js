import express from "express";
import {
  createOrder,
  getMyOrders,
  getOrderById,
} from "../controllers/orderController.js";
import { protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { createOrderValidation } from "../utils/validators.js";

const router = express.Router();

router.use(protect);

router.post("/", createOrderValidation, validateRequest, createOrder);
router.get("/mine", getMyOrders);
router.get("/:orderId", getOrderById);

export { router as orderRoutes };

