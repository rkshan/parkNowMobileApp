import { Router } from 'express';
import {
  createReservation,
  getUserReservations,
  getAllReservations,
  cancelReservation,
} from '../controllers/reservation.controller';
import { authenticateToken, requireAdmin } from '../middleware/auth.middleware';
import {
  createReservationValidation,
  reservationIdValidation,
} from '../middleware/validation.middleware';

const router = Router();

/**
 * @route   POST /api/reservations
 * @desc    Create a new reservation
 * @access  Private
 */
router.post('/', authenticateToken, createReservationValidation, createReservation);

/**
 * @route   GET /api/reservations
 * @desc    Get user's reservations (or all for admin)
 * @access  Private
 */
router.get('/', authenticateToken, getUserReservations);

/**
 * @route   GET /api/reservations/all
 * @desc    Get all reservations (Admin only)
 * @access  Private/Admin
 */
router.get('/all', authenticateToken, requireAdmin, getAllReservations);

/**
 * @route   POST /api/reservations/:id/cancel
 * @desc    Cancel a reservation
 * @access  Private
 */
router.post('/:id/cancel', authenticateToken, reservationIdValidation, cancelReservation);

export default router;
