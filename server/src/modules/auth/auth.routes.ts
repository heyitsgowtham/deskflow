import { Router } from "express";
import { validateBody } from "../../middlewares/validate";
import { loginSchema, signupSchema } from "./auth.schema";
import { asyncHandler } from "../../utils/asyncHandler";
import * as authController from "./auth.controller"
import { authenticate } from "../../middlewares/authenticate";
import { authLimiter } from "../../middlewares/rateLimiter";

const router = Router();

router.post("/signup",authLimiter, validateBody(signupSchema), asyncHandler(authController.signup));
router.post("/login",authLimiter, validateBody(loginSchema), asyncHandler(authController.login));
router.get("/me", authenticate, asyncHandler(authController.me));
router.post("/refresh", asyncHandler(authController.refresh));

router.post("/logout", asyncHandler(authController.logout));
export default router;