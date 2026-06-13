import dotenv from "dotenv";

// Load .env only when running with node (not when bundling).
// This ensures process.env.DATABASE_URL is available for the DB layer.
dotenv.config();

