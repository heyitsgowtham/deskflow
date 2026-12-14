import type { RequestHandler } from "express";
import type { Role } from "@prisma/client";
import { AppError } from "../utils/AppError";

export const authorize =
  (...roles: Role[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) {
      throw new AppError(401, "UNAUTHORIZED", "Please log in");
    }
    if (!roles.includes(req.user.role)) {
      throw new AppError(403, "FORBIDDEN", "You do not have permission to do this");
    }
    next();
  };