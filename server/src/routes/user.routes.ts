import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

/**
 * @route   GET /api/users/me
 * @desc    Get current user info
 * @access  Private
 */
router.get('/me', authenticateToken, (req, res) => {
  res.json({
    success: true,
    data: req.user,
  });
});

export default router;
