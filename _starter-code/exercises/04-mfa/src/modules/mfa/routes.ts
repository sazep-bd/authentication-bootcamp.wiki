import { Router } from "express";
import { asyncHandler, AuthedRequest } from "../../http";
import { requireJwt } from "../jwt/middleware"; // or requireSession
import { beginEnrollment, confirmEnrollment } from "./service";

export const mfaRouter = Router();

mfaRouter.post(
  "/enroll",
  requireJwt,
  asyncHandler(async (req: AuthedRequest, res) => {
    // TODO(you): const { qrDataUrl } = await beginEnrollment(req.userId!)
    // respond { qrDataUrl }  (the client renders the <img src=...> to scan)
    void beginEnrollment;
    void req;
    res.status(501).json({ error: "not implemented" });
  })
);

mfaRouter.post(
  "/verify",
  requireJwt,
  asyncHandler(async (req: AuthedRequest, res) => {
    const { code } = req.body ?? {};
    // TODO(you): const ok = confirmEnrollment(req.userId!, code)
    // ok -> { enabled: true } ; else 400 { error: "Invalid code" }
    void code;
    void confirmEnrollment;
    res.status(501).json({ error: "not implemented" });
  })
);
