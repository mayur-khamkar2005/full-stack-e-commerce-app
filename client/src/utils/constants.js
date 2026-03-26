export const sortOptions = [
  { value: "latest", label: "Newest" },
  { value: "popular", label: "Popular" },
  { value: "rating", label: "Top rated" },
  { value: "priceAsc", label: "Price: low to high" },
  { value: "priceDesc", label: "Price: high to low" },
  { value: "stock", label: "In stock" },
];

export const paymentMethods = [
  { value: "card", label: "Card" },
  { value: "upi", label: "UPI" },
  { value: "cod", label: "Cash on delivery" },
];

export const orderStatusOptions = [
  "processing",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
  "cancelled",
];

export const adminLinks = [
  { label: "Dashboard", href: "/admin/dashboard" },
  { label: "Products", href: "/admin/products" },
  { label: "Orders", href: "/admin/orders" },
];

export const heroMetrics = [
  { value: "16", label: "Seeded fashion products" },
  { value: "4", label: "Core catalog categories" },
  { value: "100%", label: "Black and white UI" },
];
