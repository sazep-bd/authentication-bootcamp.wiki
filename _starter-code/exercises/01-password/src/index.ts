import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { config } from "./config";
import { passwordRouter } from "./modules/password/routes";

/**
 * Exercise 01 — Password Authentication.
 * This exercise is self-contained. See ../../01-Password-Authentication (wiki).
 */
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(config.session.secret));
app.use(cors({ origin: true, credentials: true }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", env: config.nodeEnv });
});

app.use("/auth/password", passwordRouter);

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`[01-password] listening on http://localhost:${config.port}`);
});

export { app };
