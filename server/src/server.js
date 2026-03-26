import dotenv from "dotenv";
import { app } from "./app.js";
import { connectDB } from "./config/db.js";
import { validateEnv } from "./config/env.js";
import { bootstrapCatalog } from "./utils/bootstrapCatalog.js";

dotenv.config();

const port = process.env.PORT || 5000;

const startServer = async () => {
  validateEnv();
  await connectDB();
  await bootstrapCatalog();

  app.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
};

startServer().catch((error) => {
  console.error("Failed to start server:", error.message);
  process.exit(1);
});
