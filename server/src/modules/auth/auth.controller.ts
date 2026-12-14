import type { Request, Response } from "express";
import * as authService from './auth.service'
import {env} from "../../config/env"
import { REFRESH_TOKEN_DAYS } from "./token.service";
import { sendSuccess } from "../../utils/response";



function setRefreshCookie(res: Response, token: string): void{
    res.cookie("refreshToken", token, {
        httpOnly: true,
        secure: env.NODE_ENV === "production",
        sameSite: env.NODE_ENV === "production" ? "none"  : "lax",
        path: "/api/v1/auth",
        maxAge: REFRESH_TOKEN_DAYS * 24 * 60 * 60 * 1000
    });
}
export async function signup(req: Request, res: Response): Promise<void>{
    const result = await authService.signup(req.body, req.get("user-agent"));
    setRefreshCookie(res, result.refreshToken);
    sendSuccess(res, {user: result.user, accessToken: result.accessToken}, 201)
}

export async function login(req: Request, res: Response): Promise<void>{
    const result = await authService.login(req.body, req.get("user-agent"));
    setRefreshCookie(res, result.refreshToken);
    sendSuccess(res, {user: result.user, accessToken: result.accessToken})
}

export async function me(req: Request, res:Response): Promise<void>{
    const user = await authService.getMe(req.user!.id)
    sendSuccess(res, {user})
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const result = await authService.refresh(req.cookies?.refreshToken, req.get("user-agent"));
  setRefreshCookie(res, result.refreshToken);
  sendSuccess(res, { user: result.user, accessToken: result.accessToken });
}

export async function logout(req: Request, res: Response): Promise<void> {
  await authService.logout(req.cookies?.refreshToken);

  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: env.NODE_ENV === "production" ? "none" : "lax",
    path: "/api/v1/auth",
  });

  sendSuccess(res, null);
}