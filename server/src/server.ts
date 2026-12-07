import app from "./app";
import { env } from "./config/env";
import { prisma } from "./config/prisma";

async function start(): Promise<void> {
  try {
    await prisma.$connect();
    console.log("Database connected");
  } catch (err) {
    console.error("Database connection failed", err);
    process.exit(1);
  }

  app.listen(env.PORT, () => {
    console.log(`Server running on ${env.PORT}`);
  });
}

start();