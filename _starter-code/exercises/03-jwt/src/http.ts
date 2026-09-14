import type { Request, Response, NextFunction } from "express";

/**
 * Small shared HTTP helpers used across modules.
 */

/** Wrap an async route handler so thrown errors reach Express. */
export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}

/** A typed request that carries an authenticated user id. */
export interface AuthedRequest extends Request {
  userId?: string;
  userRoles?: string[];
}
