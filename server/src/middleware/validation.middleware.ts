import { body, query, param, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';

// Handle validation errors
export const handleValidationErrors = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
    return;
  }
  next();
};

// Auth validation rules
export const signupValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 255 })
    .withMessage('Name must be between 2 and 255 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Must be a valid email')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  handleValidationErrors,
];

export const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Must be a valid email')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors,
];

// Spot validation rules
export const createSpotValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 255 })
    .withMessage('Title must not exceed 255 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Description must not exceed 1000 characters'),
  body('latitude')
    .notEmpty()
    .withMessage('Latitude is required')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
  body('longitude')
    .notEmpty()
    .withMessage('Longitude is required')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
  body('price_per_hour')
    .notEmpty()
    .withMessage('Price per hour is required')
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  body('address')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Address must not exceed 500 characters'),
  body('spot_type')
    .optional()
    .isIn(['street', 'garage', 'lot', 'private'])
    .withMessage('Invalid spot type'),
  handleValidationErrors,
];

export const spotQueryValidation = [
  query('lat')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Invalid latitude'),
  query('lng')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Invalid longitude'),
  query('radius_km')
    .optional()
    .isFloat({ min: 0, max: 1000 })
    .withMessage('Radius must be between 0 and 1000 km'),
  query('available')
    .optional()
    .isIn(['true', 'false', '1', '0'])
    .withMessage('Available must be true or false'),
  query('spot_type')
    .optional()
    .isIn(['street', 'garage', 'lot', 'private'])
    .withMessage('Invalid spot type'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('offset')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Offset must be a positive number'),
  handleValidationErrors,
];

export const spotIdValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid spot ID'),
  handleValidationErrors,
];

// Reservation validation rules
export const createReservationValidation = [
  body('spot_id')
    .notEmpty()
    .withMessage('Spot ID is required')
    .isInt({ min: 1 })
    .withMessage('Invalid spot ID'),
  body('start_at')
    .notEmpty()
    .withMessage('Start time is required')
    .isISO8601()
    .withMessage('Start time must be a valid ISO 8601 date'),
  body('end_at')
    .notEmpty()
    .withMessage('End time is required')
    .isISO8601()
    .withMessage('End time must be a valid ISO 8601 date')
    .custom((endAt, { req }) => {
      const startAt = new Date(req.body.start_at);
      const endDate = new Date(endAt);
      if (endDate <= startAt) {
        throw new Error('End time must be after start time');
      }
      if (startAt < new Date()) {
        throw new Error('Start time cannot be in the past');
      }
      return true;
    }),
  handleValidationErrors,
];

export const reservationIdValidation = [
  param('id').isInt({ min: 1 }).withMessage('Invalid reservation ID'),
  handleValidationErrors,
];
