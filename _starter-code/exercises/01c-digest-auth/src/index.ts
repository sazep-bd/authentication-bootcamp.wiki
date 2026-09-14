import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { config } from "./config";
import { digestRouter } from "./modules/digest/routes";

/**
 * Exercise 01c — HTTP Digest Authentication (RFC 7616).
 * Self-contained. Digest can't reuse Module 1's one-way password hash (it must
 * recompute HA1), so this exercise has its own register endpoint under /digest.
 * See ../../01c-Digest-Authentication (wiki).
 */
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(config.session.secret));
app.use(cors({ origin: true, credentials: true }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", env: config.nodeEnv });
});

// Register (stores HA1) and the Digest-protected resource both live here.
app.use("/digest", digestRouter);

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`[01c-digest-auth] listening on http://localhost:${config.port}`);
});

export { app };
