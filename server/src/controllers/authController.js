import { Product } from "../models/Product.js";
import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateToken } from "../utils/auth.js";

const serializeUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  wishlist: user.wishlist || [],
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists.");
  }

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
  });

  res.status(201).json({
    success: true,
    message: "Account created successfully.",
    data: {
      token: generateToken(user._id),
      user: serializeUser(user),
    },
  });
});

export const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password.");
  }

  res.json({
    success: true,
    message: "Logged in successfully.",
    data: {
      token: generateToken(user._id),
      user: serializeUser(user),
    },
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  res.json({
    success: true,
    data: serializeUser(user),
  });
});

export const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: "wishlist",
    match: { isPublished: true },
    select:
      "name slug description shortDescription price compareAtPrice category brand stock averageRating reviewCount orderCount isFeatured images variants",
  });

  res.json({
    success: true,
    data: user?.wishlist || [],
  });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params;
  const product = await Product.findById(productId);

  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

  const user = await User.findById(req.user._id);
  const existingIndex = user.wishlist.findIndex(
    (item) => item.toString() === productId
  );

  if (existingIndex > -1) {
    user.wishlist.splice(existingIndex, 1);
  } else {
    user.wishlist.push(product._id);
  }

  await user.save();

  res.json({
    success: true,
    message:
      existingIndex > -1
        ? "Removed from wishlist."
        : "Added to wishlist.",
    data: {
      wishlist: user.wishlist,
      isWishlisted: existingIndex === -1,
    },
  });
});
