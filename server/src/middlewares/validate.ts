import type {Request, Response, NextFunction} from 'express'
import type { ZodType } from 'zod'

export const validateBody = (schema: ZodType) => (req: Request, _res: Response, next: NextFunction ) : void => {
    req.body = schema.parse(req.body);
    next()
}