import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { config } from "./config";
import { jwtRouter } from "./modules/jwt/routes";

/**
 * Exercise 03 — Token-Based Auth (JWT + Refresh).
 * Self-contained. Carries forward Module 1 (password) as a dependency.
 */
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(config.session.secret));
app.use(cors({ origin: true, credentials: true }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", env: config.nodeEnv });
});

app.use("/auth/jwt", jwtRouter);

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`[03-jwt] listening on http://localhost:${config.port}`);
});

export { app };
