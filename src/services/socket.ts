import { io, Socket } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const getSocketURL = () => {
  if (__DEV__) {
    // For Android emulator, use 10.0.2.2
    if (Platform.OS === 'android') {
      return 'http://10.0.2.2:3000';
    }
    // For iOS simulator or web
    return 'http://localhost:3000';
  }
  return 'https://your-production-api.com';
};

const SOCKET_URL = getSocketURL();

class SocketService {
  private socket: Socket | null = null;
  private isConnected: boolean = false;

  async connect(): Promise<void> {
    if (this.socket?.connected) {
      console.log('✅ Socket already connected');
      return;
    }

    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        console.log('⚠️ No auth token found, skipping socket connection');
        return;
      }

      this.socket = io(SOCKET_URL, {
        auth: { token },
        transports: ['websocket'],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
      });

      this.socket.on('connect', () => {
        console.log('✅ Socket connected:', this.socket?.id);
        this.isConnected = true;
      });

      this.socket.on('disconnect', (reason) => {
        console.log('❌ Socket disconnected:', reason);
        this.isConnected = false;
      });

      this.socket.on('connect_error', (error) => {
        console.error('Socket connection error:', error);
      });

      this.socket.on('subscribe:success', (data) => {
        console.log('Subscribed to location:', data);
      });

      this.socket.on('subscribe:spot:success', (data) => {
        console.log('Subscribed to spot:', data);
      });
    } catch (error) {
      console.error('Failed to connect socket:', error);
    }
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      console.log('Socket disconnected manually');
    }
  }

  subscribeToLocation(lat: number, lng: number, radius: number = 5): void {
    if (!this.socket?.connected) {
      console.log('⚠️ Socket not ready, skipping location subscription');
      return;
    }

    this.socket.emit('client:subscribe', { lat, lng, radius });
  }

  subscribeToSpot(spot_id: number): void {
    if (!this.socket?.connected) {
      console.log('⚠️ Socket not ready, skipping spot subscription');
      return;
    }

    this.socket.emit('client:subscribe:spot', { spot_id });
  }

  unsubscribeFromSpot(spot_id: number): void {
    if (!this.socket?.connected) {
      console.log('⚠️ Socket not ready, skipping unsubscribe');
      return;
    }

    this.socket.emit('client:unsubscribe:spot', { spot_id });
  }

  onSpotUpdated(callback: (data: any) => void): void {
    if (!this.socket) {
      console.log('⚠️ Socket not initialized, listener will be added later');
      return;
    }

    this.socket.on('spot:updated', callback);
  }

  onReservationCreated(callback: (data: any) => void): void {
    if (!this.socket) {
      console.log('⚠️ Socket not initialized, listener will be added later');
      return;
    }

    this.socket.on('reservation:created', callback);
  }

  onReservationCancelled(callback: (data: any) => void): void {
    if (!this.socket) {
      console.log('⚠️ Socket not initialized, listener will be added later');
      return;
    }

    this.socket.on('reservation:cancelled', callback);
  }

  offSpotUpdated(callback: (data: any) => void): void {
    this.socket?.off('spot:updated', callback);
  }

  offReservationCreated(callback: (data: any) => void): void {
    this.socket?.off('reservation:created', callback);
  }

  offReservationCancelled(callback: (data: any) => void): void {
    this.socket?.off('reservation:cancelled', callback);
  }

  ping(): void {
    if (this.socket?.connected) {
      this.socket.emit('ping');
      this.socket.once('pong', (data) => {
        console.log('Pong received:', data);
      });
    }
  }

  getConnectionStatus(): boolean {
    return this.isConnected;
  }
}

const socketService = new SocketService();
export default socketService;
