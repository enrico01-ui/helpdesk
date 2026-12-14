import { Router } from 'express';
import { authMiddleware } from '../../middleware/auth.middleware.js';
import { registerController, loginController, meController } from './auth.controller.js';
import { validateRequest } from '../../middleware/validate.middleware.js';
import { registerSchema, loginSchema } from './auth.schema.js';

const authRouter = Router();

authRouter.post('/register', validateRequest({ body: registerSchema }), registerController);
authRouter.post('/login', validateRequest({ body: loginSchema }), loginController);
authRouter.get('/me', authMiddleware, meController);

export default authRouter;