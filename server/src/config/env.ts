import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().default(5000),
    DATABASE_URL: z.string().min(1),
    CLIENT_URL: z.string().min(1),
    JWT_ACCESS_SECRET: z.string().min(32)
});

const parsed = envSchema.safeParse(process.env);

if(!parsed.success){
    console.error("Invalid .env values:", parsed.error.issues);
    process.exit(1)
}

export const env = parsed.data; 