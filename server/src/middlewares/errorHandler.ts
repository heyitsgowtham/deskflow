import type { Request, Response, NextFunction } from "express";
import { PrismaClientKnownRequestError } from "@prisma/client/runtime/library";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError";
import { env } from "../config/env";

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      error: { code: err.code, message: err.message, details: err.details },
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: { code: "VALIDATION_ERROR", message: "Invalid input", details: err.issues },
    });
    return;
  }


  if (err instanceof PrismaClientKnownRequestError && err.code === "P2002") {
    res.status(409).json({
      success: false,
      error: { code: "ALREADY_EXISTS", message: "A record with this value already exists" },
    });
    return;
  }


  console.error(err);
  const message = env.NODE_ENV === "production" ? "Something went wrong" : String(err);
  res.status(500).json({ success: false, error: { code: "INTERNAL_ERROR", message } });
}