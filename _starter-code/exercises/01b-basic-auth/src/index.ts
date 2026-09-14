import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { config } from "./config";
import { passwordRouter } from "./modules/password/routes";
import { basicRouter } from "./modules/basic/routes";

/**
 * Exercise 01b — HTTP Basic Authentication.
 * Self-contained. Carries forward Module 1 (password) so you can register a
 * user, then authenticate to a protected route using Basic auth.
 * See ../../01b-Basic-Authentication (wiki).
 */
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(config.session.secret));
app.use(cors({ origin: true, credentials: true }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", env: config.nodeEnv });
});

// Register a user (from Module 1) so there is something to authenticate as.
app.use("/auth/password", passwordRouter);

// The Basic-auth protected resource lives here.
app.use("/basic", basicRouter);

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`[01b-basic-auth] listening on http://localhost:${config.port}`);
});

export { app };
