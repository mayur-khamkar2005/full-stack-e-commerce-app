import { Cart } from "../models/Cart.js";
import { Review } from "../models/Review.js";
import { User } from "../models/User.js";
import { Product } from "../models/Product.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { seedMetadata } from "../utils/seedData.js";
import {
  PRODUCT_CARD_PROJECTION,
  PRODUCT_DETAIL_PROJECTION,
  buildProductFilters,
  findProductByIdentifier,
  getRelatedProducts,
  getSortOption,
  getTrendingProducts,
  refreshProductMetrics,
  sanitizeProductPayload,
} from "../services/productService.js";

export const getProducts = asyncHandler(async (req, res) => {
  const page = Math.max(Number(req.query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(req.query.limit) || 9, 1), 24);
  const skip = (page - 1) * limit;
  const filters = buildProductFilters(req.query);
  const sort = getSortOption(req.query.sort);

  const [products, totalProducts, categories, brands] = await Promise.all([
    Product.find(filters)
      .select(PRODUCT_CARD_PROJECTION)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Product.countDocuments(filters),
    Product.distinct("category", { isPublished: true }),
    Product.distinct("brand", { isPublished: true }),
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
      facets: {
        categories: categories.length ? categories : seedMetadata.categories,
        brands: brands.length ? brands : seedMetadata.brands,
      },
    },
  });
});

export const getProductByIdentifier = asyncHandler(async (req, res) => {
  const { identifier } = req.params;
  const product = await findProductByIdentifier(identifier, PRODUCT_DETAIL_PROJECTION).lean();

  if (!product || !product.isPublished) {
    throw new ApiError(404, "Product not found.");
  }

  const reviews = await Review.find({ product: product._id })
    .populate("user", "name")
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    success: true,
    data: {
      product,
      reviews,
    },
  });
});

export const getRelatedProductsByIdentifier = asyncHandler(async (req, res) => {
  const product = await findProductByIdentifier(
    req.params.identifier,
    "category brand isPublished"
  ).lean();

  if (!product || !product.isPublished) {
    throw new ApiError(404, "Product not found.");
  }

  const relatedProducts = await getRelatedProducts(
    product,
    Math.min(Math.max(Number(req.query.limit) || 4, 1), 8)
  );

  res.json({
    success: true,
    data: relatedProducts,
  });
});

export const getTrendingProductsController = asyncHandler(async (req, res) => {
  const products = await getTrendingProducts({
    category: req.query.category,
    limit: Math.min(Math.max(Number(req.query.limit) || 8, 1), 12),
  });

  res.json({
    success: true,
    data: products,
  });
});

export const createProduct = asyncHandler(async (req, res) => {
  const payload = sanitizeProductPayload(req.body);
  const product = await Product.create({
    ...payload,
    createdBy: req.user._id,
  });

  res.status(201).json({
    success: true,
    message: "Product created successfully.",
    data: product,
  });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);

  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

  Object.assign(product, sanitizeProductPayload(req.body));
  await product.save();

  res.json({
    success: true,
    message: "Product updated successfully.",
    data: product,
  });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);

  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

  await Promise.all([
    Review.deleteMany({ product: product._id }),
    User.updateMany({}, { $pull: { wishlist: product._id } }),
    Cart.updateMany({}, { $pull: { items: { product: product._id } } }),
    product.deleteOne(),
  ]);

  res.json({
    success: true,
    message: "Product deleted successfully.",
  });
});

export const upsertReview = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const product = await Product.findById(productId).select("_id isPublished");

  if (!product || !product.isPublished) {
    throw new ApiError(404, "Product not found.");
  }

  const payload = {
    rating: Number(req.body.rating),
    title: req.body.title || "",
    comment: req.body.comment,
  };

  const existingReview = await Review.findOne({
    product: productId,
    user: req.user._id,
  });

  const review = existingReview
    ? await Review.findByIdAndUpdate(existingReview._id, payload, { new: true })
    : await Review.create({
        ...payload,
        product: productId,
        user: req.user._id,
      });

  await refreshProductMetrics(productId);
  await review.populate("user", "name");

  res.status(existingReview ? 200 : 201).json({
    success: true,
    message: existingReview
      ? "Review updated successfully."
      : "Review added successfully.",
    data: review,
  });
});
