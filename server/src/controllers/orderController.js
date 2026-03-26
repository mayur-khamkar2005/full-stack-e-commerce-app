import mongoose from "mongoose";
import { Cart } from "../models/Cart.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { resolveVariantSelection } from "../services/productService.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { calculateCartTotals } from "../utils/cart.js";
import { generateOrderNumber } from "../utils/order.js";

const orderPopulate = [
  { path: "user", select: "name email role" },
  { path: "items.product", select: "name slug images" },
];

export const createOrder = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");

  if (!cart || cart.items.length === 0) {
    throw new ApiError(400, "Cart is empty.");
  }

  const missingProduct = cart.items.find((item) => !item.product);

  if (missingProduct) {
    throw new ApiError(404, "One or more products could not be found.");
  }

  const unavailableProduct = cart.items.find((item) => {
    if (!item.product.isPublished) {
      return true;
    }

    const selectedVariant = resolveVariantSelection(item.product, item.variantId);
    const availableStock = selectedVariant?.stock ?? item.product.stock;

    return availableStock < item.quantity;
  });

  if (unavailableProduct) {
    throw new ApiError(
      400,
      `${unavailableProduct.product.name} does not have enough stock.`
    );
  }

  const items = cart.items.map((item) => ({
    product: item.product._id,
    name: item.product.name,
    slug: item.product.slug,
    price: item.product.price,
    quantity: item.quantity,
    variantId: item.variantId || null,
    sku: item.sku || item.product.slug,
    size: item.size || "",
    color: item.color || "",
    image: item.image || item.product.images?.[0] || "",
  }));

  const totals = calculateCartTotals(items);

  const order = await Order.create({
    user: req.user._id,
    orderNumber: generateOrderNumber(),
    items,
    shippingAddress: req.body.shippingAddress,
    paymentMethod: req.body.paymentMethod,
    paymentStatus: req.body.paymentMethod === "cod" ? "pending" : "paid",
    orderStatus: "processing",
    subtotal: totals.subtotal,
    shippingFee: totals.shippingFee,
    taxFee: totals.taxFee,
    total: totals.total,
    notes: req.body.notes || "",
  });

  await Product.bulkWrite(
    items.map((item) => {
      if (item.variantId) {
        return {
          updateOne: {
            filter: {
              _id: item.product,
              "variants._id": item.variantId,
              "variants.stock": { $gte: item.quantity },
            },
            update: {
              $inc: {
                "variants.$.stock": -item.quantity,
                stock: -item.quantity,
                orderCount: item.quantity,
              },
            },
          },
        };
      }

      return {
        updateOne: {
          filter: { _id: item.product, stock: { $gte: item.quantity } },
          update: { $inc: { stock: -item.quantity, orderCount: item.quantity } },
        },
      };
    })
  );

  cart.items = [];
  Object.assign(cart, calculateCartTotals([]));
  await cart.save();
  await order.populate(orderPopulate);

  res.status(201).json({
    success: true,
    message: "Order placed successfully.",
    data: order,
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate("items.product", "name slug images");

  res.json({
    success: true,
    data: orders,
  });
});

export const getOrderById = asyncHandler(async (req, res) => {
  const { orderId } = req.params;

  if (!mongoose.isValidObjectId(orderId)) {
    throw new ApiError(404, "Order not found.");
  }

  const order = await Order.findById(orderId).populate(orderPopulate);

  if (!order) {
    throw new ApiError(404, "Order not found.");
  }

  if (
    req.user.role !== "admin" &&
    order.user._id.toString() !== req.user._id.toString()
  ) {
    throw new ApiError(403, "You do not have permission to view this order.");
  }

  res.json({
    success: true,
    data: order,
  });
});

export const listAllOrders = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 30);
  const skip = (page - 1) * limit;
  const filters = {};

  if (req.query.orderStatus && req.query.orderStatus !== "all") {
    filters.orderStatus = req.query.orderStatus;
  }

  const [orders, totalOrders] = await Promise.all([
    Order.find(filters)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate(orderPopulate),
    Order.countDocuments(filters),
  ]);

  res.json({
    success: true,
    data: {
      orders,
      pagination: {
        total: totalOrders,
        page,
        limit,
        pages: Math.ceil(totalOrders / limit) || 1,
      },
    },
  });
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.orderId);

  if (!order) {
    throw new ApiError(404, "Order not found.");
  }

  order.orderStatus = req.body.orderStatus;

  if (req.body.paymentStatus) {
    order.paymentStatus = req.body.paymentStatus;
  }

  await order.save();
  await order.populate(orderPopulate);

  res.json({
    success: true,
    message: "Order updated successfully.",
    data: order,
  });
});
