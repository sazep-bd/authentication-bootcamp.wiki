import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { config } from "./config";
import { oauthRouter, apiRouter } from "./modules/clientcreds/routes";

/**
 * Exercise 05b — OAuth 2.0 Client Credentials grant (machine-to-machine).
 * Self-contained. No users, no browser login: a service authenticates as itself
 * to get a token, then calls a protected API with it.
 * See ../../05b-Client-Credentials (wiki).
 */
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(config.session.secret));
app.use(cors({ origin: true, credentials: true }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", env: config.nodeEnv });
});

// Authorization server (issues tokens) and resource server (verifies them).
app.use("/oauth", oauthRouter);
app.use("/api", apiRouter);

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`[05b-client-credentials] listening on http://localhost:${config.port}`);
});

export { app };
