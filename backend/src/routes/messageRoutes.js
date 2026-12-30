import { Router } from 'express';
import { body } from 'express-validator';
import {
  submitMessage,
  getAllPublicMessages,
  getShuffledPublicMessages,
  getRandomPublicMessage,
  getPublicCount,
} from '../controllers/messageController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { submitLimiter } from '../middleware/rateLimiters.js';
import { validate } from '../middleware/validate.js';
import { MESSAGE_MAX_LENGTH, NAME_MAX_LENGTH } from '../utils/constants.js';

const router = Router();

// Public: students can ONLY submit a message
router.post(
  '/',
  submitLimiter,
  [
    body('messageText')
      .isString()
      .withMessage('Message must be text.')
      .trim()
      .notEmpty()
      .withMessage('Please enter a message before submitting.')
      .isLength({ max: MESSAGE_MAX_LENGTH })
      .withMessage(`Message cannot exceed ${MESSAGE_MAX_LENGTH} characters.`),
    body('category').optional({ values: 'null' }).isString().isLength({ max: 40 }),
    body('isAnonymous').optional().isBoolean(),
    body('senderName').optional({ values: 'null' }).isString().isLength({ max: NAME_MAX_LENGTH }),
    body('receiverName').optional({ values: 'null' }).isString().isLength({ max: NAME_MAX_LENGTH }),
    body('submissionToken').optional({ values: 'null' }).isString().isLength({ max: 80 }),
  ],
  validate,
  submitMessage
);

// Protected: ONLY the authenticated single admin can read & present messages
router.get('/live', requireAuth, getAllPublicMessages);
router.get('/live/shuffled', requireAuth, getShuffledPublicMessages);
router.get('/live/random', requireAuth, getRandomPublicMessage);
router.get('/live/count', requireAuth, getPublicCount);

export default router;
