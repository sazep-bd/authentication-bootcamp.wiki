import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { config } from "./config";
import { googleRouter } from "./modules/social/google";
import { facebookRouter } from "./modules/social/facebook";

/**
 * Exercise 06 — Social Login (Google & Facebook).
 * Self-contained. Carries forward Modules 1 (password), 3 (jwt), 5 (oauth helpers).
 */
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(config.session.secret));
app.use(cors({ origin: true, credentials: true }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", env: config.nodeEnv });
});

app.use("/auth/google", googleRouter);
app.use("/auth/facebook", facebookRouter);

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`[06-social-login] listening on http://localhost:${config.port}`);
});

export { app };
