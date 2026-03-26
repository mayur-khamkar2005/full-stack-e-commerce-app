export const CART_RULES = {
  taxRate: 0.08,
  freeShippingThreshold: 250,
  shippingFlatFee: 18,
};

export const calculateCartTotals = (items = []) => {
  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  if (!subtotal) {
    return {
      subtotal: 0,
      shippingFee: 0,
      taxFee: 0,
      total: 0,
    };
  }

  const shippingFee =
    subtotal >= CART_RULES.freeShippingThreshold
      ? 0
      : CART_RULES.shippingFlatFee;
  const taxFee = Number((subtotal * CART_RULES.taxRate).toFixed(2));
  const total = Number((subtotal + shippingFee + taxFee).toFixed(2));

  return {
    subtotal: Number(subtotal.toFixed(2)),
    shippingFee,
    taxFee,
    total,
  };
};

export const snapshotProductForCart = (product, quantity, selectedVariant = null) => ({
  product: product._id,
  quantity,
  name: product.name,
  slug: product.slug,
  price: product.price,
  variantId: selectedVariant?._id || null,
  sku: selectedVariant?.sku || product.slug,
  size: selectedVariant?.size || "",
  color: selectedVariant?.color || "",
  image: product.images?.[0] || "",
  stock: selectedVariant?.stock ?? product.stock,
});
