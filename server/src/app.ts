import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./config/env";
import { prisma } from "./config/prisma";
import { asyncHandler } from "./utils/asyncHandler";
import { sendSuccess } from "./utils/response";
import { notFound } from "./middlewares/notFound";
import { errorHandler } from "./middlewares/errorHandler";

const app = express();

// Common middlewares
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

// Health check
app.get(
  "/api/v1/health",
  asyncHandler(async (_req, res) => {
    await prisma.$queryRaw`SELECT 1`;
    sendSuccess(res, { status: "ok", uptime: Math.round(process.uptime()), db: "up" });
  })
);

app.get(
  "/api/v1/hello",
  asyncHandler(async (_req, res) => {
    sendSuccess(res, { message: "Hello Gowtham" });
  })
);

// Idhu rendum eppovume kadaisi-la
app.use(notFound);
app.use(errorHandler);

export default app;