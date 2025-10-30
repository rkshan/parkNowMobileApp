import AsyncStorage from '@react-native-async-storage/async-storage';

// Storage keys
const KEYS = {
  AUTH_TOKEN: 'authToken',
  USER_DATA: 'userData',
  CACHED_SPOTS: 'cachedSpots',
  CACHED_SPOTS_TIMESTAMP: 'cachedSpotsTimestamp',
  LAST_LOCATION: 'lastLocation',
};

// Auth Storage
export const authStorage = {
  async setToken(token: string): Promise<void> {
    await AsyncStorage.setItem(KEYS.AUTH_TOKEN, token);
  },

  async getToken(): Promise<string | null> {
    return await AsyncStorage.getItem(KEYS.AUTH_TOKEN);
  },

  async removeToken(): Promise<void> {
    await AsyncStorage.removeItem(KEYS.AUTH_TOKEN);
  },

  async setUserData(userData: any): Promise<void> {
    await AsyncStorage.setItem(KEYS.USER_DATA, JSON.stringify(userData));
  },

  async getUserData(): Promise<any | null> {
    const data = await AsyncStorage.getItem(KEYS.USER_DATA);
    return data ? JSON.parse(data) : null;
  },

  async removeUserData(): Promise<void> {
    await AsyncStorage.removeItem(KEYS.USER_DATA);
  },

  async clearAuth(): Promise<void> {
    await Promise.all([
      this.removeToken(),
      this.removeUserData(),
    ]);
  },
};

// Spots Cache Storage (for offline support)
export const spotsStorage = {
  async cacheSpots(spots: any[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.CACHED_SPOTS, JSON.stringify(spots));
    await AsyncStorage.setItem(
      KEYS.CACHED_SPOTS_TIMESTAMP,
      Date.now().toString()
    );
  },

  async getCachedSpots(): Promise<{ spots: any[]; timestamp: number } | null> {
    const spotsData = await AsyncStorage.getItem(KEYS.CACHED_SPOTS);
    const timestamp = await AsyncStorage.getItem(KEYS.CACHED_SPOTS_TIMESTAMP);

    if (!spotsData || !timestamp) {
      return null;
    }

    return {
      spots: JSON.parse(spotsData),
      timestamp: parseInt(timestamp),
    };
  },

  async clearCachedSpots(): Promise<void> {
    await AsyncStorage.removeItem(KEYS.CACHED_SPOTS);
    await AsyncStorage.removeItem(KEYS.CACHED_SPOTS_TIMESTAMP);
  },

  async isCacheValid(maxAgeMs: number = 5 * 60 * 1000): Promise<boolean> {
    const cached = await this.getCachedSpots();
    if (!cached) return false;

    const age = Date.now() - cached.timestamp;
    return age < maxAgeMs;
  },
};

// Location Storage
export const locationStorage = {
  async setLastLocation(latitude: number, longitude: number): Promise<void> {
    await AsyncStorage.setItem(
      KEYS.LAST_LOCATION,
      JSON.stringify({ latitude, longitude })
    );
  },

  async getLastLocation(): Promise<{ latitude: number; longitude: number } | null> {
    const data = await AsyncStorage.getItem(KEYS.LAST_LOCATION);
    return data ? JSON.parse(data) : null;
  },

  async clearLastLocation(): Promise<void> {
    await AsyncStorage.removeItem(KEYS.LAST_LOCATION);
  },
};

// Clear all storage (for logout or reset)
export const clearAllStorage = async (): Promise<void> => {
  await AsyncStorage.clear();
};

export default {
  auth: authStorage,
  spots: spotsStorage,
  location: locationStorage,
  clearAll: clearAllStorage,
};
