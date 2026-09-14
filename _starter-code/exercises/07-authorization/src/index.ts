import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { config } from "./config";
import { jwtRouter } from "./modules/jwt/routes";
import { authzRouter } from "./modules/authz/routes";

/**
 * Exercise 08 — Authorization (RBAC).
 * Self-contained. Carries forward Modules 1 (password) and 3 (jwt) for AuthN.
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
app.use("/authz", authzRouter);

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`[07-authorization] listening on http://localhost:${config.port}`);
});

export { app };
