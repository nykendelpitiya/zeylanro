import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.middleware';
import {
  loginRateLimiter,
  passwordResetRateLimiter,
} from '../../middlewares/rate-limit.middleware';
import {
  handleForgotPassword,
  handleGetMe,
  handleLogin,
  handleLogout,
  handleResetPassword,
} from './auth.controller';

export const authRouter = Router();

authRouter.post('/login', loginRateLimiter, handleLogin);
authRouter.post('/logout', handleLogout);
authRouter.get('/me', requireAuth, handleGetMe);
authRouter.post('/forgot-password', passwordResetRateLimiter, handleForgotPassword);
authRouter.post('/reset-password', passwordResetRateLimiter, handleResetPassword);
