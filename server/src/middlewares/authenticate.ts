import { AppError } from "../utils/AppError";
import { asyncHandler } from "../utils/asyncHandler";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { prisma } from "../config/prisma";


export const authenticate = asyncHandler(async (req, _res, next) => {
    const header = req.get("authorization");
    if(!header || !header.startsWith("Bearer ")){
        throw new AppError(401, "UNAUTHORIZED", "Please log in");
    }

    const token = header.slice(7);

    let userId: string;
    try {
        const payload = jwt.verify(token, env.JWT_ACCESS_SECRET) as jwt.JwtPayload;
        userId = payload.sub as string;
    } catch (err) {
        if (err instanceof jwt.TokenExpiredError) {
        throw new AppError(401, "TOKEN_EXPIRED", "Session expired, please log in again");
        }
        throw new AppError(401, "UNAUTHORIZED", "Invalid token");
    }

    const user = await prisma.user.findUnique({where: {id: userId}});
    if(!user || !user.isActive){
        throw new AppError(401, "UNAUTHORIZED", "Please log in");
    }
    req.user = {id: user.id, role: user.role, name: user.name}
    next()
})