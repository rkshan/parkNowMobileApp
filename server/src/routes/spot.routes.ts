import { Router } from 'express';
import {
  getSpots,
  getSpotById,
  createSpot,
  updateSpot,
  deleteSpot,
} from '../controllers/spot.controller';
import { authenticateToken, requireAdmin } from '../middleware/auth.middleware';
import {
  createSpotValidation,
  spotQueryValidation,
  spotIdValidation,
} from '../middleware/validation.middleware';

const router = Router();

/**
 * @route   GET /api/spots
 * @desc    Get all parking spots with optional filters
 * @access  Public
 * @query   lat, lng, radius_km, available, spot_type, limit, offset
 */
// Make the listing endpoint public so clients can discover nearby spots without authentication
router.get('/', spotQueryValidation, getSpots);

/**
 * @route   GET /api/spots/:id
 * @desc    Get parking spot by ID
 * @access  Private
 */
router.get('/:id', authenticateToken, spotIdValidation, getSpotById);

/**
 * @route   POST /api/spots
 * @desc    Create new parking spot (Admin only)
 * @access  Private/Admin
 */
router.post(
  '/',
  authenticateToken,
  requireAdmin,
  createSpotValidation,
  createSpot
);

/**
 * @route   PUT /api/spots/:id
 * @desc    Update parking spot (Admin only)
 * @access  Private/Admin
 */
router.put(
  '/:id',
  authenticateToken,
  requireAdmin,
  spotIdValidation,
  updateSpot
);

/**
 * @route   DELETE /api/spots/:id
 * @desc    Delete parking spot (Admin only)
 * @access  Private/Admin
 */
router.delete(
  '/:id',
  authenticateToken,
  requireAdmin,
  spotIdValidation,
  deleteSpot
);

export default router;
