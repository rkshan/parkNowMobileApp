// User types
export interface User {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  role: 'user' | 'admin';
  created_at: Date;
  updated_at: Date;
}

export interface UserResponse {
  id: number;
  email: string;
  name: string;
  role: 'user' | 'admin';
  created_at: Date;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: UserResponse;
}

// Spot types
export interface Spot {
  id: number;
  title: string;
  description: string | null;
  latitude: number;
  longitude: number;
  is_available: boolean;
  price_per_hour: number;
  sensor_id: string | null;
  address: string | null;
  spot_type: 'street' | 'garage' | 'lot' | 'private';
  created_at: Date;
  updated_at: Date;
}

export interface SpotWithDistance extends Spot {
  distance_km?: number;
}

export interface CreateSpotRequest {
  title: string;
  description?: string;
  latitude: number;
  longitude: number;
  price_per_hour: number;
  address?: string;
  spot_type?: 'street' | 'garage' | 'lot' | 'private';
}

export interface SpotQueryParams {
  lat?: string;
  lng?: string;
  radius_km?: string;
  available?: string;
  spot_type?: string;
  limit?: string;
  offset?: string;
}

// Reservation types
export interface Reservation {
  id: number;
  user_id: number;
  spot_id: number;
  start_at: Date;
  end_at: Date;
  status: 'pending' | 'confirmed' | 'cancelled' | 'expired';
  total_price: number | null;
  created_at: Date;
  updated_at: Date;
}

export interface ReservationWithDetails extends Reservation {
  user_name?: string;
  user_email?: string;
  spot_title?: string;
  spot_latitude?: number;
  spot_longitude?: number;
  spot_address?: string;
}

export interface CreateReservationRequest {
  spot_id: number;
  start_at: string;
  end_at: string;
}

export interface ReservationConflict {
  hasConflict: boolean;
  conflictingReservation?: Reservation;
}

// Message types
export interface Message {
  id: number;
  user_id: number | null;
  type: string;
  payload: any;
  is_read: boolean;
  created_at: Date;
}

// Socket event types
export interface SocketAuthData {
  token: string;
  userId?: number;
}

export interface SubscribeData {
  token: string;
  lat: number;
  lng: number;
  radius: number;
}

export interface SpotUpdatedEvent {
  spot_id: number;
  is_available: boolean;
  current_reservation_id: number | null;
}

export interface ReservationCreatedEvent {
  reservation: ReservationWithDetails;
}

export interface ReservationCancelledEvent {
  reservation_id: number;
  spot_id: number;
}

// JWT payload type
export interface JWTPayload {
  userId: number;
  email: string;
  role: 'user' | 'admin';
}

// Request with authenticated user
export interface AuthRequest extends Request {
  user?: JWTPayload;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Pagination
export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}
