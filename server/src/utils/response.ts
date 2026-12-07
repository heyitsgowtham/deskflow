import type { Response } from "express";

export function sendSuccess(res: Response, data: unknown, statusCode = 200, meta?: unknown): void {
  res.status(statusCode).json({ success: true, data, ...(meta ? { meta } : {}) });
}