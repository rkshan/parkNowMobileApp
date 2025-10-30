import { Server as SocketIOServer, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { JWTPayload, SubscribeData } from '../types';

interface AuthenticatedSocket extends Socket {
  userId?: number;
  userEmail?: string;
}

// Verify JWT token for socket connection
const verifySocketToken = (token: string): JWTPayload | null => {
  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) return null;

    const decoded = jwt.verify(token, secret) as JWTPayload;
    return decoded;
  } catch (error) {
    return null;
  }
};

// Calculate a simple grid hash for geographic grouping
const getGridHash = (lat: number, lng: number, precision: number = 2): string => {
  const latRounded = Math.floor(lat * Math.pow(10, precision));
  const lngRounded = Math.floor(lng * Math.pow(10, precision));
  return `geo:${latRounded}:${lngRounded}`;
};

export const initializeSocketHandlers = (io: SocketIOServer): void => {
  // Middleware to authenticate socket connections
  io.use((socket: AuthenticatedSocket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token;

    if (!token) {
      return next(new Error('Authentication error: Token required'));
    }

    const decoded = verifySocketToken(token as string);
    if (!decoded) {
      return next(new Error('Authentication error: Invalid token'));
    }

    socket.userId = decoded.userId;
    socket.userEmail = decoded.email;
    next();
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    console.log(`✅ Socket connected: ${socket.id} (User: ${socket.userId})`);

    // Join user-specific room
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    // Handle geographic subscription
    socket.on('client:subscribe', (data: SubscribeData) => {
      try {
        const { lat, lng } = data;

        // Leave previous geo rooms
        const rooms = Array.from(socket.rooms);
        rooms.forEach((room) => {
          if (room.startsWith('geo:')) {
            socket.leave(room);
          }
        });

        // Join new geo room
        const gridHash = getGridHash(lat, lng);
        socket.join(gridHash);

        console.log(`📍 User ${socket.userId} subscribed to ${gridHash}`);

        socket.emit('subscribe:success', {
          message: 'Subscribed to location updates',
          grid: gridHash,
        });
      } catch (error) {
        console.error('Subscribe error:', error);
        socket.emit('subscribe:error', {
          message: 'Failed to subscribe to location',
        });
      }
    });

    // Handle spot-specific subscription
    socket.on('client:subscribe:spot', (data: { spot_id: number }) => {
      try {
        const { spot_id } = data;
        const roomName = `spot:${spot_id}`;
        socket.join(roomName);

        console.log(`🅿️ User ${socket.userId} subscribed to spot ${spot_id}`);

        socket.emit('subscribe:spot:success', {
          message: `Subscribed to spot ${spot_id} updates`,
          spot_id,
        });
      } catch (error) {
        console.error('Spot subscribe error:', error);
        socket.emit('subscribe:spot:error', {
          message: 'Failed to subscribe to spot',
        });
      }
    });

    // Handle unsubscribe from spot
    socket.on('client:unsubscribe:spot', (data: { spot_id: number }) => {
      try {
        const { spot_id } = data;
        const roomName = `spot:${spot_id}`;
        socket.leave(roomName);

        console.log(`🅿️ User ${socket.userId} unsubscribed from spot ${spot_id}`);
      } catch (error) {
        console.error('Spot unsubscribe error:', error);
      }
    });

    // Handle ping for connection health check
    socket.on('ping', () => {
      socket.emit('pong', { timestamp: Date.now() });
    });

    // Handle disconnect
    socket.on('disconnect', (reason) => {
      console.log(`❌ Socket disconnected: ${socket.id} (Reason: ${reason})`);
    });

    // Handle errors
    socket.on('error', (error) => {
      console.error(`Socket error for ${socket.id}:`, error);
    });
  });

  console.log('🔌 Socket.io handlers initialized');
};

// Helper function to emit spot updates to relevant clients
export const emitSpotUpdate = (
  io: SocketIOServer,
  spotId: number,
  latitude: number,
  longitude: number,
  data: any
): void => {
  // Emit to spot-specific room
  io.to(`spot:${spotId}`).emit('spot:updated', data);

  // Emit to geographic room
  const gridHash = getGridHash(latitude, longitude);
  io.to(gridHash).emit('spot:updated', data);

  // Also broadcast to all connected clients
  io.emit('spot:updated', data);
};
