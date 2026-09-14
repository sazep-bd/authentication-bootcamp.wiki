import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { config } from "./config";
import { sessionRouter } from "./modules/session/routes";

/**
 * Exercise 02 — Session-Based Authentication.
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

app.use("/auth/session", sessionRouter);

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`[02-session] listening on http://localhost:${config.port}`);
});

export { app };
