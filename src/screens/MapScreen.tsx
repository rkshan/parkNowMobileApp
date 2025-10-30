import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Alert,
  TouchableOpacity,
  Text,
  ActivityIndicator,
  Platform,
} from 'react-native';
import MapView, { Marker, Region, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import { spotsAPI } from '../services/api';
import socketService from '../services/socket';
import { Spot } from '../types';
import { SpotDetailModal } from '../components/SpotDetailModal';

export const MapScreen: React.FC = () => {
  const [spots, setSpots] = useState<Spot[]>([]);
  const [selectedSpot, setSelectedSpot] = useState<Spot | null>(null);
  const [loading, setLoading] = useState(true);
  const [region, setRegion] = useState<Region>({
    latitude: 6.9271,
    longitude: 79.8612,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    console.log('MapScreen mounted - Initial region:', region);
    requestLocationPermission();
    loadSpots();
    
    // Delay socket connection slightly to ensure auth is ready
    const timer = setTimeout(() => {
      setupSocketListeners();
    }, 1000);

    return () => {
      clearTimeout(timer);
      socketService.disconnect();
    };
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({});
        const newRegion = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        };
        setRegion(newRegion);
        mapRef.current?.animateToRegion(newRegion);
      }
    } catch (error) {
      console.error('Location permission error:', error);
    }
  };

  const loadSpots = async () => {
    try {
      setLoading(true);
      console.log('🔍 Requesting spots for region:', {
        lat: region.latitude,
        lng: region.longitude,
        radius_km: 500
      });
      
      const response = await spotsAPI.getSpots({
        lat: region.latitude,
        lng: region.longitude,
        radius_km: 500,
      });

      console.log('📡 API Response:', JSON.stringify(response, null, 2));
      console.log('📊 Response data length:', response.data?.length);

      if (response.success && response.data) {
        // Convert string coordinates to numbers
        const normalizedSpots = response.data.map((spot: any) => ({
          ...spot,
          latitude: typeof spot.latitude === 'string' ? parseFloat(spot.latitude) : spot.latitude,
          longitude: typeof spot.longitude === 'string' ? parseFloat(spot.longitude) : spot.longitude,
          price_per_hour: typeof spot.price_per_hour === 'string' ? parseFloat(spot.price_per_hour) : spot.price_per_hour,
        }));
        console.log(`✅ Loaded ${normalizedSpots.length} parking spots`);
        console.log('First 3 spots:', normalizedSpots.slice(0, 3));
        setSpots(normalizedSpots);
      } else {
        console.log('❌ Response not successful or no data:', response);
      }
    } catch (error: any) {
      console.error('❌ Load spots error:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
      Alert.alert('Error', error.response?.data?.message || 'Failed to load parking spots');
    } finally {
      setLoading(false);
    }
  };

  const setupSocketListeners = async () => {
    try {
      await socketService.connect();
      
      // Wait for socket to be fully connected before subscribing
      const checkConnection = setInterval(() => {
        if (socketService.getConnectionStatus()) {
          clearInterval(checkConnection);
          
          socketService.subscribeToLocation(
            region.latitude,
            region.longitude,
            5000
          );

          socketService.onSpotUpdated((spot) => {
            setSpots((prevSpots) =>
              prevSpots.map((s) => (s.id === spot.id ? { 
                ...s, 
                ...spot,
                latitude: parseFloat(spot.latitude),
                longitude: parseFloat(spot.longitude),
                price_per_hour: parseFloat(spot.price_per_hour),
              } : s))
            );
          });

          socketService.onReservationCreated((reservation) => {
            // Update spot availability
            setSpots((prevSpots) =>
              prevSpots.map((s) =>
                s.id === reservation.spot_id
                  ? { ...s, is_available: false }
                  : s
              )
            );
          });
        }
      }, 100);

      // Clear interval after 5 seconds if not connected
      setTimeout(() => clearInterval(checkConnection), 5000);
    } catch (error) {
      console.log('Socket connection error (non-critical):', error);
    }
  };

  const handleRegionChangeComplete = (newRegion: Region) => {
    setRegion(newRegion);
    socketService.subscribeToLocation(
      newRegion.latitude,
      newRegion.longitude,
      5000
    );
  };

  const handleMarkerPress = (spot: Spot) => {
    setSelectedSpot(spot);
  };

  const handleRefresh = () => {
    loadSpots();
  };

  useEffect(() => {
    console.log(`🗺️ Spots state updated: ${spots.length} spots`);
    if (spots.length > 0) {
      console.log('� First spot:', spots[0].title, 'at', spots[0].latitude, spots[0].longitude);
    }
  }, [spots]);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={region}
        region={region}
        onRegionChangeComplete={handleRegionChangeComplete}
        showsUserLocation
        showsMyLocationButton
        showsCompass
        loadingEnabled
      >
        {/* Test marker at Galle Face */}
        <Marker
          coordinate={{
            latitude: 6.9271,
            longitude: 79.8470,
          }}
          title="Test Marker"
          description="Testing marker visibility"
          pinColor="red"
        />
        
        {spots.map((spot) => (
          <Marker
            key={spot.id}
            coordinate={{
              latitude: spot.latitude,
              longitude: spot.longitude,
            }}
            onPress={() => handleMarkerPress(spot)}
            title={spot.title}
            description={`LKR ${spot.price_per_hour}/h`}
            pinColor={spot.is_available ? 'green' : 'red'}
          />
        ))}
      </MapView>

      <TouchableOpacity style={styles.refreshButton} onPress={handleRefresh}>
        <Text style={styles.refreshText}>🔄 Refresh</Text>
      </TouchableOpacity>

      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      )}

      {selectedSpot && (
        <SpotDetailModal
          spot={selectedSpot}
          onClose={() => setSelectedSpot(null)}
          onReservationComplete={() => {
            setSelectedSpot(null);
            loadSpots();
          }}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    alignItems: 'center',
  },
  marker: {
    padding: 8,
    borderRadius: 10,
    alignItems: 'center',
    minWidth: 60,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  markerText: {
    fontSize: 16,
  },
  markerPrice: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 2,
  },
  refreshButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  refreshText: {
    fontSize: 14,
    fontWeight: '600',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
