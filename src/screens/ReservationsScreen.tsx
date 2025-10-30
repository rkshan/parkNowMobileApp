import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { reservationsAPI } from '../services/api';
import socketService from '../services/socket';

interface Reservation {
  id: number;
  spot_id: number;
  spot_title: string;
  spot_address: string;
  start_at: string;
  end_at: string;
  status: string;
  total_price: number;
  created_at: string;
}

export const ReservationsScreen: React.FC = () => {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadReservations();
    
    // Setup socket listeners (but don't connect here, Map screen handles connection)
    const timer = setTimeout(() => {
      setupSocketListeners();
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const setupSocketListeners = () => {
    try {
      socketService.onReservationCreated((reservation) => {
        loadReservations();
      });

      socketService.onReservationCancelled((reservation) => {
        setReservations((prev) =>
          prev.map((r) =>
            r.id === reservation.id ? { ...r, status: 'cancelled' } : r
          )
        );
      });
    } catch (error) {
      console.log('Socket listener setup error (non-critical):', error);
    }
  };

  const loadReservations = async () => {
    try {
      setLoading(true);
      const response = await reservationsAPI.getMyReservations();
      if (response.success && response.data) {
        setReservations(response.data);
      }
    } catch (error) {
      console.error('Load reservations error:', error);
      Alert.alert('Error', 'Failed to load reservations');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleCancelReservation = (reservationId: number) => {
    Alert.alert(
      'Cancel Reservation',
      'Are you sure you want to cancel this reservation?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              const response = await reservationsAPI.cancelReservation(reservationId);
              if (response.success) {
                Alert.alert('Success', 'Reservation cancelled');
                loadReservations();
              }
            } catch (error: any) {
              Alert.alert('Error', error.response?.data?.message || 'Failed to cancel');
            }
          },
        },
      ]
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return '#00C853';
      case 'completed':
        return '#666';
      case 'cancelled':
        return '#FF3B30';
      default:
        return '#999';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderReservation = ({ item }: { item: Reservation }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.spotTitle}>{item.spot_title}</Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      <Text style={styles.address}>{item.spot_address}</Text>

      <View style={styles.timeSection}>
        <View style={styles.timeRow}>
          <Text style={styles.timeLabel}>Start:</Text>
          <Text style={styles.timeValue}>{formatDate(item.start_at)}</Text>
        </View>
        <View style={styles.timeRow}>
          <Text style={styles.timeLabel}>End:</Text>
          <Text style={styles.timeValue}>{formatDate(item.end_at)}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={styles.price}>${item.total_price.toFixed(2)}</Text>
        {item.status === 'active' && (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => handleCancelReservation(item.id)}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>My Reservations</Text>
      
      {reservations.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🅿️</Text>
          <Text style={styles.emptyText}>No reservations yet</Text>
          <Text style={styles.emptySubtext}>
            Find parking spots on the map and make your first reservation!
          </Text>
        </View>
      ) : (
        <FlatList
          data={reservations}
          renderItem={renderReservation}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={loadReservations} />
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#fff',
  },
  list: {
    padding: 15,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  spotTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  address: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  timeSection: {
    marginBottom: 12,
  },
  timeRow: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  timeLabel: {
    fontSize: 14,
    color: '#666',
    width: 50,
  },
  timeValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  cancelButton: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
});
