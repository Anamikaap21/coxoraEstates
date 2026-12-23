import compression from "compression";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import { corsOptions } from "./config/cors.js";
import { env } from "./config/env.js";
import { ensureStorageDirectories, STORAGE_PATHS } from "./config/storage.js";
import { csrfProtection } from "./middleware/csrfMiddleware.js";
import errorHandler from "./middleware/errorMiddleware.js";
import notFoundHandler from "./middleware/notFoundMiddleware.js";
import { apiLimiter } from "./middleware/rateLimitMiddleware.js";
import routes from "./routes/index.js";
import { sanitizeNoSql } from "./utils/sanitize.js";

ensureStorageDirectories();

const app = express();

app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(cors(corsOptions));
app.use(compression());

if (!env.isTest) {
  app.use(morgan(env.isProduction ? "combined" : "dev"));
}

app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true, limit: "2mb" }));
app.use(cookieParser());

// Strip MongoDB operator keys ($ / .) from incoming bodies & queries
app.use((req, _res, next) => {
  if (req.body && typeof req.body === "object") {
    req.body = sanitizeNoSql(req.body);
  }
  if (req.query && typeof req.query === "object") {
    req.query = sanitizeNoSql(req.query);
  }
  next();
});

app.use(csrfProtection);

// Serve ONLY public property images; NEVER expose uploads/private!
app.use(
  "/uploads/properties",
  express.static(STORAGE_PATHS.properties, {
    maxAge: "7d",
    fallthrough: false,
  })
);

app.use("/api", apiLimiter, routes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
