import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { config } from "./config";
import { authServerRouter } from "./modules/authserver/routes";
import { clientRouter } from "./modules/client/routes";

/**
 * Exercise 05a — OAuth 2.0 Authorization Code + PKCE, BOTH SIDES.
 * Self-contained: this one process plays the authorization server (/oauth/*)
 * AND the client/relying party (/client/*), so you can build and observe the
 * whole handshake without an external provider.
 * See ../../05a-Authorization-Code (wiki).
 */
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(config.session.secret));
app.use(cors({ origin: true, credentials: true }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", env: config.nodeEnv });
});

// Authorization server (the "IdP").
app.use("/oauth", authServerRouter);
// Client / relying party (your app).
app.use("/client", clientRouter);

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`[05a-authorization-code] listening on http://localhost:${config.port}`);
});

export { app };
