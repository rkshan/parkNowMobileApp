// User types
export interface User {
  id: number;
  email: string;
  name: string;
  role: 'user' | 'admin';
  created_at: string;
}

export interface UserResponse {
  id: number;
  email: string;
  name: string;
  role: 'user' | 'admin';
  created_at: string;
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
  created_at: string;
  updated_at: string;
  distance_km?: number;
}

// Reservation types
export interface Reservation {
  id: number;
  user_id: number;
  spot_id: number;
  start_at: string;
  end_at: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'expired';
  total_price: number | null;
  created_at: string;
  updated_at: string;
  spot_title?: string;
  spot_latitude?: number;
  spot_longitude?: number;
  spot_address?: string;
  user_name?: string;
  user_email?: string;
}

// Location types
export interface Location {
  latitude: number;
  longitude: number;
}

export interface Region extends Location {
  latitudeDelta: number;
  longitudeDelta: number;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// Socket event types
export interface SpotUpdatedEvent {
  spot_id: number;
  is_available: boolean;
  current_reservation_id: number | null;
}

export interface ReservationCreatedEvent {
  reservation: Reservation;
}

export interface ReservationCancelledEvent {
  reservation_id: number;
  spot_id: number;
}

// Navigation types
export type RootStackParamList = {
  Login: undefined;
  Signup: undefined;
  Home: undefined;
  SpotDetail: { spotId: number };
  Reservations: undefined;
  Profile: undefined;
  Admin: undefined;
};
