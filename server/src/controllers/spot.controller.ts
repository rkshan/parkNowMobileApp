import { Request, Response } from 'express';
import { query } from '../config/database';
import {
  Spot,
  SpotWithDistance,
  CreateSpotRequest,
  SpotQueryParams,
} from '../types';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

// Calculate distance between two coordinates using Haversine formula
const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371; // Earth's radius in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export const getSpots = async (
  req: Request<{}, {}, {}, SpotQueryParams>,
  res: Response
): Promise<void> => {
  try {
    const {
      lat,
      lng,
      radius_km = '10',
      available,
      spot_type,
      limit = '50',
      offset = '0',
    } = req.query;

    let sql = 'SELECT * FROM spots WHERE 1=1';
    const params: any[] = [];

    // Filter by availability
    if (available !== undefined) {
      sql += ' AND is_available = ?';
      params.push(available === 'true' || available === '1');
    }

    // Filter by spot type
    if (spot_type) {
      sql += ' AND spot_type = ?';
      params.push(spot_type);
    }

    // Add ordering
    sql += ' ORDER BY id DESC';

    // Add pagination
    sql += ' LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const spots = await query<RowDataPacket[]>(sql, params);

    let spotsWithDistance: SpotWithDistance[] = spots as Spot[];

    // Calculate distances if coordinates provided
    if (lat && lng) {
      const userLat = parseFloat(lat);
      const userLng = parseFloat(lng);
      const radiusKm = parseFloat(radius_km);

      spotsWithDistance = spots
        .map((spot) => {
          const distance = calculateDistance(
            userLat,
            userLng,
            parseFloat(spot.latitude),
            parseFloat(spot.longitude)
          );
          return {
            ...spot,
            distance_km: Math.round(distance * 100) / 100,
          } as SpotWithDistance;
        })
        .filter((spot) => (spot.distance_km || 0) <= radiusKm)
        .sort((a, b) => (a.distance_km || 0) - (b.distance_km || 0));
    }

    res.json({
      success: true,
      data: spotsWithDistance,
      count: spotsWithDistance.length,
    });
  } catch (error) {
    console.error('Get spots error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch spots',
    });
  }
};

export const getSpotById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const spots = await query<RowDataPacket[]>(
      'SELECT * FROM spots WHERE id = ?',
      [id]
    );

    if (spots.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Spot not found',
      });
      return;
    }

    res.json({
      success: true,
      data: spots[0],
    });
  } catch (error) {
    console.error('Get spot error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch spot',
    });
  }
};

export const createSpot = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const {
      title,
      description,
      latitude,
      longitude,
      price_per_hour,
      address,
      spot_type = 'street',
    }: CreateSpotRequest = req.body;

    const result = await query<ResultSetHeader>(
      `INSERT INTO spots (title, description, latitude, longitude, price_per_hour, address, spot_type) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [title, description || null, latitude, longitude, price_per_hour, address || null, spot_type]
    );

    const spots = await query<RowDataPacket[]>(
      'SELECT * FROM spots WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      data: spots[0],
      message: 'Spot created successfully',
    });
  } catch (error) {
    console.error('Create spot error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create spot',
    });
  }
};

export const updateSpot = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Build dynamic update query
    const allowedFields = [
      'title',
      'description',
      'latitude',
      'longitude',
      'is_available',
      'price_per_hour',
      'address',
      'spot_type',
      'sensor_id',
    ];

    const fields: string[] = [];
    const values: any[] = [];

    Object.keys(updates).forEach((key) => {
      if (allowedFields.includes(key)) {
        fields.push(`${key} = ?`);
        values.push(updates[key]);
      }
    });

    if (fields.length === 0) {
      res.status(400).json({
        success: false,
        message: 'No valid fields to update',
      });
      return;
    }

    values.push(id);

    await query(
      `UPDATE spots SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    const spots = await query<RowDataPacket[]>(
      'SELECT * FROM spots WHERE id = ?',
      [id]
    );

    if (spots.length === 0) {
      res.status(404).json({
        success: false,
        message: 'Spot not found',
      });
      return;
    }

    res.json({
      success: true,
      data: spots[0],
      message: 'Spot updated successfully',
    });
  } catch (error) {
    console.error('Update spot error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update spot',
    });
  }
};

export const deleteSpot = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;

    const result = await query<ResultSetHeader>(
      'DELETE FROM spots WHERE id = ?',
      [id]
    );

    if (result.affectedRows === 0) {
      res.status(404).json({
        success: false,
        message: 'Spot not found',
      });
      return;
    }

    res.json({
      success: true,
      message: 'Spot deleted successfully',
    });
  } catch (error) {
    console.error('Delete spot error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete spot',
    });
  }
};
