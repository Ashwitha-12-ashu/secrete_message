import { Router } from 'express';
import { body } from 'express-validator';
import { loginAdmin, logoutAdmin, getCurrentAdmin } from '../controllers/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { loginLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.post(
  '/login',
  loginLimiter,
  [
    body('username').isString().trim().notEmpty().withMessage('Username is required.'),
    body('password').isString().notEmpty().withMessage('Password is required.'),
  ],
  validate,
  loginAdmin
);

router.post('/logout', logoutAdmin);
router.get('/me', requireAuth, getCurrentAdmin);

export default router;
