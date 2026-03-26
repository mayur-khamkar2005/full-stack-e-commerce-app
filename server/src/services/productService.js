import mongoose from "mongoose";
import slugify from "slugify";
import { Product } from "../models/Product.js";
import { Review } from "../models/Review.js";
import { ApiError } from "../utils/ApiError.js";

export const PRODUCT_CARD_PROJECTION =
  "name slug description shortDescription price compareAtPrice category brand stock images averageRating reviewCount orderCount isFeatured variants createdAt";

export const PRODUCT_DETAIL_PROJECTION =
  "name slug description shortDescription price compareAtPrice category brand stock images tags features specifications averageRating reviewCount orderCount variants isFeatured isPublished createdAt";

export const escapeRegex = (value = "") =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const normalizeArray = (value) =>
  Array.isArray(value) ? value.map((item) => String(item).trim()).filter(Boolean) : [];

export const normalizeImages = (images = []) =>
  [...new Set(normalizeArray(images))];

export const normalizeVariants = (variants = [], productName = "") =>
  (Array.isArray(variants) ? variants : [])
    .map((variant, index) => {
      const size = String(variant?.size || "").trim().toUpperCase();
      const color = String(variant?.color || "").trim();
      const stock = Math.max(Number(variant?.stock || 0), 0);

      if (!size) {
        return null;
      }

      const skuBase =
        variant?.sku ||
        `${productName || "product"}-${color || "mono"}-${size}-${index + 1}`;

      return {
        size,
        color,
        stock,
        sku: slugify(skuBase, {
          lower: true,
          strict: true,
          trim: true,
        }),
      };
    })
    .filter(Boolean);

const normalizeSpecifications = (specifications = []) =>
  (Array.isArray(specifications) ? specifications : [])
    .map((item) => ({
      label: String(item?.label || "").trim(),
      value: String(item?.value || "").trim(),
    }))
    .filter((item) => item.label && item.value);

export const sanitizeProductPayload = (payload) => {
  const name = String(payload.name || "").trim();
  const variants = normalizeVariants(payload.variants, name);
  const stock = variants.length
    ? variants.reduce((sum, variant) => sum + variant.stock, 0)
    : Math.max(Number(payload.stock || 0), 0);

  return {
    name,
    description: String(payload.description || "").trim(),
    shortDescription: String(payload.shortDescription || "").trim(),
    price: Number(payload.price),
    compareAtPrice: payload.compareAtPrice ? Number(payload.compareAtPrice) : null,
    category: String(payload.category || "").trim(),
    brand: String(payload.brand || "").trim(),
    stock,
    images: normalizeImages(payload.images),
    variants,
    tags: normalizeArray(payload.tags),
    features: normalizeArray(payload.features),
    specifications: normalizeSpecifications(payload.specifications),
    isFeatured: payload.isFeatured === true || payload.isFeatured === "true",
    isPublished:
      typeof payload.isPublished === "boolean"
        ? payload.isPublished
        : payload.isPublished !== "false",
  };
};

export const getSortOption = (sort = "latest") => {
  const sortMap = {
    latest: { createdAt: -1 },
    priceAsc: { price: 1, createdAt: -1 },
    priceDesc: { price: -1, createdAt: -1 },
    rating: { averageRating: -1, reviewCount: -1, orderCount: -1 },
    popular: { orderCount: -1, averageRating: -1, reviewCount: -1, createdAt: -1 },
    stock: { stock: -1, createdAt: -1 },
  };

  return sortMap[sort] || sortMap.latest;
};

export const buildProductFilters = (query, { includeUnpublished = false } = {}) => {
  const filters = includeUnpublished ? {} : { isPublished: true };
  const search = String(query.search || "").trim();
  const ids = String(query.ids || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .filter((item) => mongoose.isValidObjectId(item));

  if (query.featured === "true") {
    filters.isFeatured = true;
  }

  if (ids.length) {
    filters._id = { $in: ids };
  }

  if (query.category && query.category !== "all") {
    filters.category = new RegExp(`^${escapeRegex(query.category)}$`, "i");
  }

  if (query.brand && query.brand !== "all") {
    filters.brand = new RegExp(`^${escapeRegex(query.brand)}$`, "i");
  }

  if (query.minPrice || query.maxPrice) {
    filters.price = {};

    if (query.minPrice) {
      filters.price.$gte = Number(query.minPrice);
    }

    if (query.maxPrice) {
      filters.price.$lte = Number(query.maxPrice);
    }
  }

  if (search) {
    filters.$text = { $search: search };
  }

  return filters;
};

export const resolveVariantSelection = (product, variantId) => {
  if (!product?.variants?.length) {
    return null;
  }

  if (!variantId) {
    throw new ApiError(400, "Please select a size before adding this item.");
  }

  const selectedVariant = product.variants.find(
    (variant) => variant._id.toString() === String(variantId)
  );

  if (!selectedVariant) {
    throw new ApiError(404, "Selected variant is no longer available.");
  }

  return selectedVariant;
};

export const refreshProductMetrics = async (productId) => {
  const [summary] = await Review.aggregate([
    {
      $match: {
        product: new mongoose.Types.ObjectId(productId),
      },
    },
    {
      $group: {
        _id: "$product",
        averageRating: { $avg: "$rating" },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  await Product.findByIdAndUpdate(productId, {
    averageRating: Number((summary?.averageRating || 0).toFixed(1)),
    reviewCount: summary?.reviewCount || 0,
  });
};

export const findProductByIdentifier = async (identifier, projection) => {
  const filter = mongoose.isValidObjectId(identifier)
    ? { _id: identifier }
    : { slug: identifier };

  return Product.findOne(filter).select(projection);
};

export const getRelatedProducts = async (product, limit = 4) => {
  const relatedProducts = await Product.aggregate([
    {
      $match: {
        _id: { $ne: new mongoose.Types.ObjectId(product._id) },
        isPublished: true,
        $or: [{ category: product.category }, { brand: product.brand }],
      },
    },
    {
      $addFields: {
        relevanceScore: {
          $add: [
            { $cond: [{ $eq: ["$category", product.category] }, 4, 0] },
            { $cond: [{ $eq: ["$brand", product.brand] }, 3, 0] },
            { $cond: ["$isFeatured", 1, 0] },
            { $multiply: ["$averageRating", 2] },
            { $multiply: ["$reviewCount", 0.1] },
            { $multiply: ["$orderCount", 0.15] },
          ],
        },
      },
    },
    {
      $sort: {
        relevanceScore: -1,
        createdAt: -1,
      },
    },
    {
      $project: {
        name: 1,
        slug: 1,
        description: 1,
        shortDescription: 1,
        price: 1,
        compareAtPrice: 1,
        category: 1,
        brand: 1,
        stock: 1,
        images: 1,
        averageRating: 1,
        reviewCount: 1,
        orderCount: 1,
        isFeatured: 1,
        variants: 1,
      },
    },
    {
      $limit: limit,
    },
  ]);

  return relatedProducts;
};

export const getTrendingProducts = async ({ limit = 8, category = "all" } = {}) => {
  const filters = { isPublished: true };

  if (category && category !== "all") {
    filters.category = new RegExp(`^${escapeRegex(category)}$`, "i");
  }

  return Product.find(filters)
    .select(PRODUCT_CARD_PROJECTION)
    .sort({
      orderCount: -1,
      averageRating: -1,
      reviewCount: -1,
      isFeatured: -1,
      createdAt: -1,
    })
    .limit(limit)
    .lean();
};
