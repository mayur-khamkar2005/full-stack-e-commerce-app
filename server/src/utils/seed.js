import dotenv from "dotenv";
import { connectDB } from "../config/db.js";
import { Cart } from "../models/Cart.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { Review } from "../models/Review.js";
import { User } from "../models/User.js";
import { refreshProductMetrics } from "../services/productService.js";
import { seedProducts } from "./seedData.js";

dotenv.config();

const seed = async () => {
  await connectDB();

  await Promise.all([
    Review.deleteMany(),
    Order.deleteMany(),
    Cart.deleteMany(),
    Product.deleteMany(),
  ]);

  await User.deleteMany({
    email: {
      $in: [
        "admin@merncommerce.dev",
        "user@merncommerce.dev",
        "ava.styles@merncommerce.dev",
        "liam.fit@merncommerce.dev",
        "noah.edit@merncommerce.dev",
        "mia.looks@merncommerce.dev",
        "olivia.mode@merncommerce.dev",
      ],
    },
  });

  const adminUser = await User.create({
    name: "Store Admin",
    email: "admin@merncommerce.dev",
    password: "Admin@12345",
    role: "admin",
  });

  const shopper = await User.create({
    name: "Sample User",
    email: "user@merncommerce.dev",
    password: "User@12345",
    role: "user",
  });

  const reviewers = await User.create([
    {
      name: "Ava Carter",
      email: "ava.styles@merncommerce.dev",
      password: "Review@12345",
      role: "user",
    },
    {
      name: "Liam Brooks",
      email: "liam.fit@merncommerce.dev",
      password: "Review@12345",
      role: "user",
    },
    {
      name: "Noah Hayes",
      email: "noah.edit@merncommerce.dev",
      password: "Review@12345",
      role: "user",
    },
    {
      name: "Mia Turner",
      email: "mia.looks@merncommerce.dev",
      password: "Review@12345",
      role: "user",
    },
    {
      name: "Olivia Reed",
      email: "olivia.mode@merncommerce.dev",
      password: "Review@12345",
      role: "user",
    },
  ]);

  const products = await Product.create(
    seedProducts.map((product) => ({
      ...product,
      createdBy: adminUser._id,
    }))
  );

  const reviewOpeners = [
    "The fit feels premium and the finish looks even better in person.",
    "Material quality is strong and the silhouette holds up throughout the day.",
    "Exactly the kind of clean monochrome piece that works with almost everything.",
    "The sizing was accurate and the overall feel is more elevated than expected.",
    "Comfort, shape, and texture all landed in the right place for me.",
  ];
  const reviewClosers = [
    "It has enough structure to feel polished without becoming stiff.",
    "Would buy another piece from this same line without hesitation.",
    "Great balance between comfort and a sharp editorial look.",
    "The delivery experience was smooth and the product matched the photos.",
    "Easy recommendation if you want a modern black-and-white wardrobe piece.",
  ];

  const reviewDocuments = products.flatMap((product, productIndex) =>
    reviewers.slice(0, 3).map((reviewer, reviewerIndex) => ({
      product: product._id,
      user: reviewers[(productIndex + reviewerIndex) % reviewers.length]._id,
      rating: 5 - ((productIndex + reviewerIndex) % 2),
      title: [
        "Clean fit and finish",
        "Premium everyday pick",
        "Better than expected",
      ][reviewerIndex],
      comment: `${reviewOpeners[(productIndex + reviewerIndex) % reviewOpeners.length]} ${
        product.name
      } from ${product.brand} feels dialed in for ${
        product.category.toLowerCase()
      } styling. ${
        reviewClosers[(productIndex + reviewerIndex) % reviewClosers.length]
      }`,
    }))
  );

  await Review.insertMany(reviewDocuments);
  await Promise.all(products.map((product) => refreshProductMetrics(product._id)));

  shopper.wishlist = products.slice(0, 4).map((product) => product._id);
  await shopper.save();

  console.log("Seed completed successfully.");
  console.log("Admin: admin@merncommerce.dev / Admin@12345");
  console.log("User: user@merncommerce.dev / User@12345");
  process.exit(0);
};

seed().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});
