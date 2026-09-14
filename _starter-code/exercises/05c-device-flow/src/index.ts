import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { config } from "./config";
import { deviceRouter } from "./modules/device/routes";

/**
 * Exercise 05c — OAuth 2.0 Device Authorization grant (RFC 8628).
 * Self-contained. For input-constrained devices (TVs, CLIs): the device shows a
 * short code, the human approves it on a phone/laptop, the device polls for a
 * token. See ../../05c-Device-Flow (wiki).
 */
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser(config.session.secret));
app.use(cors({ origin: true, credentials: true }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", env: config.nodeEnv });
});

app.use("/oauth", deviceRouter);

app.listen(config.port, () => {
  // eslint-disable-next-line no-console
  console.log(`[05c-device-flow] listening on http://localhost:${config.port}`);
});

export { app };
