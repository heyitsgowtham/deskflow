import { prisma } from "../../config/prisma";
import { AppError } from "../../utils/AppError";
import type { SignupInput, LoginInput } from "./auth.schema";
import bcrypt from "bcrypt";
import  { createRefreshToken, signAccessToken, hashToken } from "./token.service";
import type { User } from "@prisma/client";

function toPublicUser(user: User){
    return{
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt
    }
}

export async function signup(input: SignupInput, userAgent?: string){
    const existing = await prisma.user.findUnique({where: {email: input.email}});
    if(existing){
        throw new AppError(409, "EMAIL_ALREADY_EXISTS", "This email is already registered");
    }

    const passwordHash = await bcrypt.hash(input.password, 10);

    const user = await prisma.user.create({
        data: {name: input.name, email: input.email, passwordHash}
    });

    const accessToken = signAccessToken(user.id, user.role);
    const refreshToken = await createRefreshToken(user.id, userAgent);

    return{user: toPublicUser(user), accessToken, refreshToken}
}


export async function login(input: LoginInput, userAgent?: string) {
    const user = await prisma.user.findUnique({where: {email: input.email}});
    if(!user){
        throw new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
    }


    const isMatch = await bcrypt.compare(input.password, user.passwordHash)
    if(!isMatch){
        throw new AppError(401, "INVALID_CREDENTIALS", 'Invalid email or password ')
    }

    if(!user.isActive){
        throw new AppError(403, "ACCOUNT_DISABLED", "your account has been disabled");
    }

    prisma.user.update({where: {id: user.id}, data : {lastLoginAt: new Date()}});

    const accessToken = signAccessToken(user.id, user.role);
    const refreshToken = await createRefreshToken(user.id, userAgent)

    return {user: toPublicUser(user), accessToken, refreshToken}
}


export async function getMe(userId: string){
    const user = await prisma.user.findUnique({where: {id: userId}});
    if(!user){
        throw new AppError(404, "USER_NOT_FOUND", "User not found")
    }
    return toPublicUser(user);
}



export async function refresh(rawToken: string | undefined, userAgent?: string) {
  if (!rawToken) {
    throw new AppError(401, "UNAUTHORIZED", "Please log in");
  }

  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(rawToken) },
    include: { user: true },
  });

  
  if (!stored || stored.revokedAt || stored.expiresAt < new Date() || !stored.user.isActive) {
    throw new AppError(401, "INVALID_REFRESH_TOKEN", "Session expired, please log in again");
  }


  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revokedAt: new Date() },
  });

 
  const accessToken = signAccessToken(stored.user.id, stored.user.role);
  const refreshToken = await createRefreshToken(stored.user.id, userAgent);

  return { user: toPublicUser(stored.user), accessToken, refreshToken };
}

export async function logout(rawToken: string | undefined) {
  if (!rawToken) return;   // cookie illana onnum panna vendaam

  await prisma.refreshToken.updateMany({
    where: { tokenHash: hashToken(rawToken), revokedAt: null },
    data: { revokedAt: new Date() },
  });
}