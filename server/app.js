import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import linkRoutes from "./routes/links.js";
import statsRoutes from "./routes/stats.js";
import { followLink } from "./controllers/redirectController.js";
import { errorHandler, notFound } from "./middleware/error.js";
import { RESERVED } from "./utils/code.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/links", linkRoutes);
app.use("/api/stats", statsRoutes);

// Public redirect. Declared last so it can never shadow an API route, and the
// pattern only matches the shape a real short code can have.
app.get("/:code([A-Za-z0-9_-]{3,32})", (req, res, next) => {
  if (RESERVED.has(req.params.code.toLowerCase())) return next();
  return followLink(req, res, next);
});

app.use(notFound);
app.use(errorHandler);

export default app;
