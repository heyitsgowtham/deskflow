import jwt from "jsonwebtoken"
import crypto from "crypto"
import type { Role } from "@prisma/client"
import { env } from "../../config/env"
import { prisma } from "../../config/prisma"

const ACCESS_TOKEN_TTL = "15m";
export const REFRESH_TOKEN_DAYS = 7;

export function signAccessToken(userId: string, role: Role): string {
    return jwt.sign({role}, env.JWT_ACCESS_SECRET, {
        subject: userId,
        expiresIn: ACCESS_TOKEN_TTL,
    });
}

export function hashToken(token: string): string{
    return crypto.createHash("sha256").update(token).digest("hex");
}

export async function createRefreshToken(userId: string, userAgent?: string): Promise<string>{
    const token = crypto.randomBytes(64).toString("hex");

    await prisma.refreshToken.create({
        data: {
            userId,
            tokenHash: hashToken(token),
            userAgent,
            expiresAt: new Date(Date.now() + REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000)
        }
    })
    return token
}

