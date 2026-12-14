import { rateLimit } from "express-rate-limit";
import { AppError } from "../utils/AppError";

export const authLimiter = rateLimit({
  windowMs: 60 * 1000,          
  limit: 5,                    
  standardHeaders: "draft-8",  
  legacyHeaders: false,        
  handler: (_req, _res, next) => {
    next(new AppError(429, "TOO_MANY_REQUESTS", "Too many attempts. Try again in a minute."));
  },
});