import { Cart } from "../models/Cart.js";
import { Product } from "../models/Product.js";
import { resolveVariantSelection } from "../services/productService.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { calculateCartTotals, snapshotProductForCart } from "../utils/cart.js";

const cartPopulate = {
  path: "items.product",
  select:
    "name slug price stock category brand isPublished images averageRating reviewCount variants",
};

const serializeCart = (cart) => ({
  ...cart.toJSON(),
  itemCount: cart.items.reduce((sum, item) => sum + item.quantity, 0),
});

const ensureCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  return cart;
};

const isSameCartLine = (item, productId, variantId) =>
  item.product.toString() === String(productId) &&
  String(item.variantId || "") === String(variantId || "");

const resolveInventory = (product, variantId) => {
  const selectedVariant = resolveVariantSelection(product, variantId);

  return {
    selectedVariant,
    availableStock: selectedVariant?.stock ?? product.stock,
  };
};

const syncCartWithCatalog = async (cart) => {
  if (!cart.items.length) {
    Object.assign(cart, calculateCartTotals([]));
    await cart.save();
    return cart.populate(cartPopulate);
  }

  const productIds = cart.items.map((item) => item.product);
  const products = await Product.find({
    _id: { $in: productIds },
    isPublished: true,
  });

  const productMap = new Map(
    products.map((product) => [product._id.toString(), product])
  );

  cart.items = cart.items
    .map((item) => {
      const product = productMap.get(item.product.toString());

      if (!product || !product.isPublished) {
        return null;
      }

      let inventory;

      try {
        inventory = resolveInventory(product, item.variantId);
      } catch {
        return null;
      }

      const { selectedVariant, availableStock } = inventory;

      if (availableStock <= 0) {
        return null;
      }

      const quantity = Math.min(item.quantity, availableStock);

      return quantity > 0
        ? snapshotProductForCart(product, quantity, selectedVariant)
        : null;
    })
    .filter(Boolean);

  Object.assign(cart, calculateCartTotals(cart.items));
  await cart.save();
  await cart.populate(cartPopulate);

  return cart;
};

export const getCart = asyncHandler(async (req, res) => {
  const cart = await ensureCart(req.user._id);
  const syncedCart = await syncCartWithCatalog(cart);

  res.json({
    success: true,
    data: serializeCart(syncedCart),
  });
});

export const addCartItem = asyncHandler(async (req, res) => {
  const { productId, quantity, variantId } = req.body;
  const product = await Product.findById(productId);

  if (!product || !product.isPublished) {
    throw new ApiError(404, "Product not found.");
  }

  const nextQuantityValue = Number(quantity);
  const { selectedVariant, availableStock } = resolveInventory(product, variantId);

  if (availableStock <= 0) {
    throw new ApiError(400, "This product is out of stock.");
  }

  const cart = await ensureCart(req.user._id);
  const existingItem = cart.items.find(
    (item) => isSameCartLine(item, productId, variantId)
  );
  const nextQuantity = (existingItem?.quantity || 0) + nextQuantityValue;

  if (nextQuantity > availableStock) {
    throw new ApiError(400, "Requested quantity exceeds available stock.");
  }

  if (existingItem) {
    Object.assign(
      existingItem,
      snapshotProductForCart(product, nextQuantity, selectedVariant)
    );
  } else {
    cart.items.push(
      snapshotProductForCart(product, nextQuantityValue, selectedVariant)
    );
  }

  Object.assign(cart, calculateCartTotals(cart.items));
  await cart.save();
  await cart.populate(cartPopulate);

  res.status(201).json({
    success: true,
    message: "Item added to cart.",
    data: serializeCart(cart),
  });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { cartItemId } = req.params;
  const { quantity } = req.body;
  const cart = await ensureCart(req.user._id);
  const itemIndex = cart.items.findIndex(
    (item) => item._id.toString() === cartItemId
  );

  if (itemIndex === -1) {
    throw new ApiError(404, "Cart item not found.");
  }

  if (Number(quantity) === 0) {
    cart.items.splice(itemIndex, 1);
  } else {
    const cartItem = cart.items[itemIndex];
    const productId = cartItem.product.toString();
    const product = await Product.findById(productId);

    if (!product || !product.isPublished) {
      throw new ApiError(404, "Product not found.");
    }

    const { selectedVariant, availableStock } = resolveInventory(
      product,
      cartItem.variantId
    );

    if (Number(quantity) > availableStock) {
      throw new ApiError(400, "Requested quantity exceeds available stock.");
    }

    Object.assign(
      cartItem,
      snapshotProductForCart(product, Number(quantity), selectedVariant)
    );
  }

  Object.assign(cart, calculateCartTotals(cart.items));
  await cart.save();
  await cart.populate(cartPopulate);

  res.json({
    success: true,
    message: "Cart updated successfully.",
    data: serializeCart(cart),
  });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const { cartItemId } = req.params;
  const cart = await ensureCart(req.user._id);
  const initialLength = cart.items.length;

  cart.items = cart.items.filter((item) => item._id.toString() !== cartItemId);

  if (cart.items.length === initialLength) {
    throw new ApiError(404, "Cart item not found.");
  }

  Object.assign(cart, calculateCartTotals(cart.items));
  await cart.save();
  await cart.populate(cartPopulate);

  res.json({
    success: true,
    message: "Item removed from cart.",
    data: serializeCart(cart),
  });
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await ensureCart(req.user._id);
  cart.items = [];
  Object.assign(cart, calculateCartTotals([]));
  await cart.save();

  res.json({
    success: true,
    message: "Cart cleared successfully.",
    data: serializeCart(cart),
  });
});
