import { Product } from "../models/Product.js";
import { seedProducts } from "./seedData.js";

export const bootstrapCatalog = async () => {
  if (process.env.AUTO_SEED_PRODUCTS === "false") {
    return;
  }

  const existingProducts = await Product.countDocuments({ isPublished: true });

  if (existingProducts > 0) {
    return;
  }

  await Product.create(seedProducts.slice(0, 5));
  console.log("Bootstrapped 5 sample products for local development.");
};
