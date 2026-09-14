import { Router } from "express";
import { asyncHandler } from "../../http";
import { registerUser, loginUser } from "./service";

export const passwordRouter = Router();

passwordRouter.post(
  "/register",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body ?? {};
    // TODO(you): call registerUser and respond 201 with { id, email }.
    // Handle "User already exists" as a 409.
    void email;
    void password;
    void registerUser;
    res.status(501).json({ error: "not implemented" });
  })
);

passwordRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const { email, password } = req.body ?? {};
    // TODO(you): call loginUser. On success respond { id, email }.
    // On failure respond 401 with a GENERIC message ("Invalid credentials").
    void email;
    void password;
    void loginUser;
    res.status(501).json({ error: "not implemented" });
  })
);
