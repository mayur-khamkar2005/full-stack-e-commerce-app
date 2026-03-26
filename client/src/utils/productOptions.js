export const EMPTY_PRODUCT_IMAGE = `data:image/svg+xml;utf8,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 520" fill="none">
    <rect width="520" height="520" rx="36" fill="#f5f5f5" />
    <rect x="36" y="36" width="448" height="448" rx="28" fill="#ffffff" stroke="#d4d4d4" />
    <rect x="172" y="128" width="176" height="228" rx="36" fill="#111111" />
    <rect x="208" y="164" width="104" height="144" rx="24" fill="#2f2f2f" />
    <text x="260" y="414" text-anchor="middle" font-size="22" fill="#6b7280" font-family="Arial, Helvetica, sans-serif">PRODUCT IMAGE</text>
  </svg>
`)}`;

export const getPrimaryProductImage = (product) =>
  product?.images?.[0] || EMPTY_PRODUCT_IMAGE;

export const findVariantById = (variants = [], variantId) =>
  variants.find((variant) => variant._id === variantId || variant._id?.toString?.() === String(variantId));

export const getDefaultVariant = (variants = []) =>
  variants.find((variant) => Number(variant.stock) > 0) || variants[0] || null;

export const getColorOptions = (variants = []) =>
  [...new Set(variants.map((variant) => variant.color).filter(Boolean))];

export const getSizesForColor = (variants = [], color = "") =>
  color ? variants.filter((variant) => variant.color === color) : variants;

export const getCurrentStock = (product, selectedVariant) =>
  selectedVariant?.stock ?? product?.stock ?? 0;

export const formatVariantLabel = (item = {}) =>
  [item.size, item.color].filter(Boolean).join(" / ");
