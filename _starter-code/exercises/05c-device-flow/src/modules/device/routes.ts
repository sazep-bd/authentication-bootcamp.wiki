import { Router } from "express";
import jwt from "jsonwebtoken";
import { config } from "../../config";
import { asyncHandler } from "../../http";
import {
  createDeviceAuth,
  findByDeviceCode,
  findByUserCode,
  isExpired,
} from "./store";

export const deviceRouter = Router();

const POLL_INTERVAL_SECONDS = 5;

/**
 * Step 1 — Device Authorization Request (RFC 8628 §3.1).
 * The device (no browser) asks for codes.
 * POST /oauth/device_authorization
 */
deviceRouter.post(
  "/device_authorization",
  asyncHandler(async (req, res) => {
    const record = createDeviceAuth();
    // The device shows `user_code` and `verification_uri` to the human, and
    // polls the token endpoint with `device_code`.
    const base = `${req.protocol}://${req.get("host")}`;
    res.json({
      device_code: record.deviceCode,
      user_code: record.userCode,
      verification_uri: `${base}/device`,
      verification_uri_complete: `${base}/device?code=${record.userCode}`,
      expires_in: 600,
      interval: POLL_INTERVAL_SECONDS,
    });
  })
);

/**
 * Step 2 — Approval by the human on a second device.
 * In a real system this page requires the user to LOG IN first, then approve.
 * We simulate that: the caller supplies who they are.
 * POST /oauth/device_approve  { user_code, subject, decision: "approve"|"deny" }
 */
deviceRouter.post(
  "/device_approve",
  asyncHandler(async (req, res) => {
    const { user_code, subject, decision } = (req.body ?? {}) as Record<string, string>;
    const record = user_code ? findByUserCode(user_code) : undefined;
    if (!record || isExpired(record)) {
      res.status(404).json({ error: "unknown or expired user_code" });
      return;
    }
    // TODO(you):
    // - if decision === "deny" -> record.status = "denied"
    // - else -> record.status = "approved"; record.subject = subject || "user"
    // - respond { status: record.status }
    void decision;
    void subject;
    res.status(501).json({ error: "not_implemented" });
  })
);

/**
 * Step 3 — Token Request, polled by the device (RFC 8628 §3.4).
 * POST /oauth/token  grant_type=urn:ietf:params:oauth:grant-type:device_code
 *                    device_code=<from step 1>
 * While pending, respond 400 { error: "authorization_pending" } and the device
 * keeps polling every `interval` seconds.
 */
deviceRouter.post(
  "/token",
  asyncHandler(async (req, res) => {
    const body = (req.body ?? {}) as Record<string, string>;
    if (body.grant_type !== "urn:ietf:params:oauth:grant-type:device_code") {
      res.status(400).json({ error: "unsupported_grant_type" });
      return;
    }
    const record = body.device_code ? findByDeviceCode(body.device_code) : undefined;
    if (!record) {
      res.status(400).json({ error: "invalid_grant" });
      return;
    }
    if (isExpired(record)) {
      res.status(400).json({ error: "expired_token" });
      return;
    }

    // TODO(you): map the record's status to the RFC 8628 polling responses:
    // - "pending"  -> res.status(400).json({ error: "authorization_pending" })
    // - "denied"   -> res.status(400).json({ error: "access_denied" })
    // - "approved" -> issue a JWT access token for record.subject and respond
    //     const token = jwt.sign({}, config.jwt.accessSecret,
    //       { subject: record.subject, expiresIn: config.jwt.accessTtl });
    //     res.json({ access_token: token, token_type: "Bearer",
    //                expires_in: config.jwt.accessTtl });
    // (Real servers also return "slow_down" if the device polls too fast.)
    void jwt;
    void config;
    res.status(501).json({ error: "not_implemented" });
  })
);
