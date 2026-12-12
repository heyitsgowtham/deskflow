import { Router } from "express";
import { validateBody } from "../../middlewares/validate";
import { loginSchema, signupSchema } from "./auth.schema";
import { asyncHandler } from "../../utils/asyncHandler";
import * as authController from "./auth.controller"


const router = Router();

router.post("/signup", validateBody(signupSchema), asyncHandler(authController.signup));
router.post("/login", validateBody(loginSchema), asyncHandler(authController.login));

export default router;