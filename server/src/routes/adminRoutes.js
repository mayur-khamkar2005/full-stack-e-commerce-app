import express from "express";
import {
  getAdminProducts,
  getDashboardOverview,
  getUsers,
} from "../controllers/adminController.js";
import {
  listAllOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { authorizeRoles, protect } from "../middleware/authMiddleware.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { updateOrderStatusValidation } from "../utils/validators.js";

const router = express.Router();

router.use(protect, authorizeRoles("admin"));

router.get("/dashboard", getDashboardOverview);
router.get("/products", getAdminProducts);
router.get("/orders", listAllOrders);
router.patch(
  "/orders/:orderId",
  updateOrderStatusValidation,
  validateRequest,
  updateOrderStatus
);
router.get("/users", getUsers);

export { router as adminRoutes };

