import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { User } from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const buildAdminProductFilters = (query) => {
  const filters = {};

  if (query.search) {
    const searchRegex = new RegExp(escapeRegex(query.search), "i");
    filters.$or = [
      { name: searchRegex },
      { category: searchRegex },
      { brand: searchRegex },
    ];
  }

  if (query.isPublished === "true") {
    filters.isPublished = true;
  }

  if (query.isPublished === "false") {
    filters.isPublished = false;
  }

  return filters;
};

export const getDashboardOverview = asyncHandler(async (_req, res) => {
  const [usersCount, productsCount, ordersCount, pendingOrders, lowStockProducts] =
    await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: { $in: ["processing", "confirmed"] } }),
      Product.find({ stock: { $lte: 10 } })
        .sort({ stock: 1 })
        .limit(6),
    ]);

  const [revenueSummary] = await Order.aggregate([
    {
      $group: {
        _id: null,
        revenue: { $sum: "$total" },
      },
    },
  ]);

  const recentOrders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .populate("user", "name email");

  res.json({
    success: true,
    data: {
      stats: {
        usersCount,
        productsCount,
        ordersCount,
        pendingOrders,
        revenue: Number((revenueSummary?.revenue || 0).toFixed(2)),
      },
      lowStockProducts,
      recentOrders,
    },
  });
});

export const getAdminProducts = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 30);
  const skip = (page - 1) * limit;
  const filters = buildAdminProductFilters(req.query);

  const [products, totalProducts] = await Promise.all([
    Product.find(filters).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Product.countDocuments(filters),
  ]);

  res.json({
    success: true,
    data: {
      products,
      pagination: {
        total: totalProducts,
        page,
        limit,
        pages: Math.ceil(totalProducts / limit) || 1,
      },
    },
  });
});

export const getUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 }).select("-password");

  res.json({
    success: true,
    data: users,
  });
});
