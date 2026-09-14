import { Router } from "express";
import { asyncHandler } from "../../http";
import { loginUser } from "../password/service";
import { store } from "../../store";
import {
  signAccessToken,
  issueRefreshToken,
  rotateRefreshToken,
} from "./service";
import { requireJwt } from "./middleware";

export const jwtRouter = Router();

jwtRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body ?? {};
    // TODO(you): authenticate (reuse loginUser), then respond with
    // { accessToken: signAccessToken(user.id, user.roles),
    //   refreshToken: issueRefreshToken(user.id) }
    // Consider setting the refresh token as an HttpOnly cookie instead of JSON.
    void email;
    void password;
    void loginUser;
    void signAccessToken;
    void issueRefreshToken;
    res.status(501).json({ error: "not implemented" });
  })
);

jwtRouter.post("/refresh", (req, res) => {
  const { refreshToken } = req.body ?? {};
  // TODO(you): call rotateRefreshToken(refreshToken); return the new pair.
  // On reuse/invalid -> 401 (the user must log in again).
  void refreshToken;
  void rotateRefreshToken;
  res.status(501).json({ error: "not implemented" });
});

jwtRouter.post("/logout", (_req, res) => {
  // TODO(you): revoke the presented refresh token (store.revokeRefreshToken by jti),
  // or revoke all for the user. Access tokens simply expire on their own.
  res.status(501).json({ error: "not implemented" });
});

jwtRouter.get("/me", requireJwt, (_req, res) => {
  // TODO(you): return the user for req.userId.
  void store;
  res.status(501).json({ error: "not implemented" });
});
