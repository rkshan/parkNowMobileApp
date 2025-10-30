import { Request, Response } from 'express';
import { transaction, query } from '../config/database';
import {
  ReservationWithDetails,
  CreateReservationRequest,
} from '../types';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { io } from '../index';

// Calculate total price based on hours
const calculateTotalPrice = (
  startAt: Date,
  endAt: Date,
  pricePerHour: number
): number => {
  const hours = (endAt.getTime() - startAt.getTime()) / (1000 * 60 * 60);
  return Math.round(hours * pricePerHour * 100) / 100;
};

export const createReservation = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
      return;
    }

    const { spot_id, start_at, end_at }: CreateReservationRequest = req.body;
    const user_id = req.user.userId;

    // Use transaction with row locking to prevent race conditions
    const reservation = await transaction(async (connection) => {
      // Lock the spot row for update
      const [spots] = await connection.execute<RowDataPacket[]>(
        'SELECT * FROM spots WHERE id = ? FOR UPDATE',
        [spot_id]
      );

      if (spots.length === 0) {
        throw new Error('Spot not found');
      }

      const spot = spots[0];

      // Check if spot is available
      if (!spot.is_available) {
        throw new Error('Spot is currently unavailable');
      }

      // Check for overlapping reservations
      const [overlapping] = await connection.execute<RowDataPacket[]>(
        `SELECT * FROM reservations 
         WHERE spot_id = ? 
         AND status IN ('pending', 'confirmed')
         AND (
           (start_at <= ? AND end_at > ?) OR
           (start_at < ? AND end_at >= ?) OR
           (start_at >= ? AND end_at <= ?)
         )
         FOR UPDATE`,
        [spot_id, start_at, start_at, end_at, end_at, start_at, end_at]
      );

      if (overlapping.length > 0) {
        throw new Error(
          'This spot is already reserved for the selected time period'
        );
      }

      // Calculate total price
      const startDate = new Date(start_at);
      const endDate = new Date(end_at);
      const totalPrice = calculateTotalPrice(
        startDate,
        endDate,
        parseFloat(spot.price_per_hour)
      );

      // Create reservation
      const [result] = await connection.execute<ResultSetHeader>(
        `INSERT INTO reservations (user_id, spot_id, start_at, end_at, status, total_price)
         VALUES (?, ?, ?, ?, 'confirmed', ?)`,
        [user_id, spot_id, start_at, end_at, totalPrice]
      );

      // Update spot availability
      await connection.execute(
        'UPDATE spots SET is_available = FALSE WHERE id = ?',
        [spot_id]
      );

      // Fetch created reservation with details
      const [reservations] = await connection.execute<RowDataPacket[]>(
        `SELECT r.*, u.name as user_name, u.email as user_email,
                s.title as spot_title, s.latitude, s.longitude, s.address as spot_address
         FROM reservations r
         JOIN users u ON r.user_id = u.id
         JOIN spots s ON r.spot_id = s.id
         WHERE r.id = ?`,
        [result.insertId]
      );

      return reservations[0] as ReservationWithDetails;
    });

    // Emit socket event for real-time update
    io.emit('spot:updated', {
      spot_id,
      is_available: false,
      current_reservation_id: reservation.id,
    });

    io.emit('reservation:created', {
      reservation,
    });

    res.status(201).json({
      success: true,
      data: reservation,
      message: 'Reservation created successfully',
    });
  } catch (error: any) {
    console.error('Create reservation error:', error);

    // Handle specific errors
    if (error.message === 'Spot not found') {
      res.status(404).json({
        success: false,
        message: error.message,
      });
      return;
    }

    if (
      error.message === 'Spot is currently unavailable' ||
      error.message?.includes('already reserved')
    ) {
      res.status(409).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create reservation',
    });
  }
};

export const getUserReservations = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
      return;
    }

    const reservations = await query<RowDataPacket[]>(
      `SELECT r.*, s.title as spot_title, s.latitude, s.longitude, 
              s.address as spot_address, s.price_per_hour
       FROM reservations r
       JOIN spots s ON r.spot_id = s.id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [req.user.userId]
    );

    res.json({
      success: true,
      data: reservations,
    });
  } catch (error) {
    console.error('Get reservations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reservations',
    });
  }
};

export const getAllReservations = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const reservations = await query<RowDataPacket[]>(
      `SELECT r.*, u.name as user_name, u.email as user_email,
              s.title as spot_title, s.latitude, s.longitude, s.address as spot_address
       FROM reservations r
       JOIN users u ON r.user_id = u.id
       JOIN spots s ON r.spot_id = s.id
       ORDER BY r.created_at DESC
       LIMIT 100`
    );

    res.json({
      success: true,
      data: reservations,
    });
  } catch (error) {
    console.error('Get all reservations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch reservations',
    });
  }
};

export const cancelReservation = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
      return;
    }

    const { id } = req.params;

    await transaction(async (connection) => {
      // Get reservation with lock
      const [reservations] = await connection.execute<RowDataPacket[]>(
        'SELECT * FROM reservations WHERE id = ? FOR UPDATE',
        [id]
      );

      if (reservations.length === 0) {
        throw new Error('Reservation not found');
      }

      const reservation = reservations[0];

      // Check ownership (unless admin)
      if (
        req.user!.role !== 'admin' &&
        reservation.user_id !== req.user!.userId
      ) {
        throw new Error('Not authorized to cancel this reservation');
      }

      // Check if already cancelled
      if (reservation.status === 'cancelled') {
        throw new Error('Reservation is already cancelled');
      }

      // Update reservation status
      await connection.execute(
        'UPDATE reservations SET status = ? WHERE id = ?',
        ['cancelled', id]
      );

      // Make spot available again
      await connection.execute(
        'UPDATE spots SET is_available = TRUE WHERE id = ?',
        [reservation.spot_id]
      );

      // Emit socket events
      io.emit('spot:updated', {
        spot_id: reservation.spot_id,
        is_available: true,
        current_reservation_id: null,
      });

      io.emit('reservation:cancelled', {
        reservation_id: parseInt(id),
        spot_id: reservation.spot_id,
      });
    });

    res.json({
      success: true,
      message: 'Reservation cancelled successfully',
    });
  } catch (error: any) {
    console.error('Cancel reservation error:', error);

    if (error.message === 'Reservation not found') {
      res.status(404).json({
        success: false,
        message: error.message,
      });
      return;
    }

    if (
      error.message === 'Not authorized to cancel this reservation' ||
      error.message === 'Reservation is already cancelled'
    ) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Failed to cancel reservation',
    });
  }
};
