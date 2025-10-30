import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Spot } from '../types';
import { reservationsAPI } from '../services/api';

interface SpotDetailModalProps {
  spot: Spot;
  onClose: () => void;
  onReservationComplete: () => void;
}

export const SpotDetailModal: React.FC<SpotDetailModalProps> = ({
  spot,
  onClose,
  onReservationComplete,
}) => {
  const [loading, setLoading] = useState(false);
  const [duration, setDuration] = useState(1); // hours

  const handleReserve = async () => {
    if (!spot.is_available) {
      Alert.alert('Unavailable', 'This spot is currently not available');
      return;
    }

    Alert.alert(
      'Confirm Reservation',
      `Reserve ${spot.title} for ${duration} hour(s)?\n\nTotal: $${(spot.price_per_hour * duration).toFixed(2)}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            setLoading(true);
            try {
              const startAt = new Date();
              const endAt = new Date(startAt.getTime() + duration * 60 * 60 * 1000);

              const response = await reservationsAPI.createReservation({
                spot_id: spot.id,
                start_at: startAt.toISOString(),
                end_at: endAt.toISOString(),
              });

              if (response.success) {
                Alert.alert('Success', 'Parking spot reserved successfully!');
                onReservationComplete();
              } else {
                throw new Error(response.message || 'Reservation failed');
              }
            } catch (error: any) {
              const message = error.response?.data?.message || error.message || 'Failed to reserve spot';
              Alert.alert('Reservation Failed', message);
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <Modal
      visible={true}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <ScrollView>
            <View style={styles.header}>
              <Text style={styles.title}>{spot.title}</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.statusBadge}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: spot.is_available ? '#00C853' : '#FF3B30' },
                ]}
              />
              <Text style={styles.statusText}>
                {spot.is_available ? 'Available' : 'Occupied'}
              </Text>
            </View>

            <View style={styles.infoSection}>
              <Text style={styles.label}>Address</Text>
              <Text style={styles.value}>{spot.address || 'Not specified'}</Text>
            </View>

            <View style={styles.infoSection}>
              <Text style={styles.label}>Price</Text>
              <Text style={styles.priceValue}>${spot.price_per_hour}/hour</Text>
            </View>

            <View style={styles.infoSection}>
              <Text style={styles.label}>Type</Text>
              <Text style={styles.value}>{spot.spot_type || 'Standard'}</Text>
            </View>

            {spot.description && (
              <View style={styles.infoSection}>
                <Text style={styles.label}>Description</Text>
                <Text style={styles.value}>{spot.description}</Text>
              </View>
            )}

            <View style={styles.durationSection}>
              <Text style={styles.label}>Duration (hours)</Text>
              <View style={styles.durationButtons}>
                {[1, 2, 3, 4, 8, 12].map((hours) => (
                  <TouchableOpacity
                    key={hours}
                    style={[
                      styles.durationButton,
                      duration === hours && styles.durationButtonActive,
                    ]}
                    onPress={() => setDuration(hours)}
                  >
                    <Text
                      style={[
                        styles.durationButtonText,
                        duration === hours && styles.durationButtonTextActive,
                      ]}
                    >
                      {hours}h
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.totalSection}>
              <Text style={styles.totalLabel}>Total Cost</Text>
              <Text style={styles.totalValue}>
                ${(spot.price_per_hour * duration).toFixed(2)}
              </Text>
            </View>

            <TouchableOpacity
              style={[
                styles.reserveButton,
                (!spot.is_available || loading) && styles.reserveButtonDisabled,
              ]}
              onPress={handleReserve}
              disabled={!spot.is_available || loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.reserveButtonText}>
                  {spot.is_available ? 'Reserve Now' : 'Not Available'}
                </Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modal: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  closeButton: {
    padding: 5,
  },
  closeText: {
    fontSize: 28,
    color: '#999',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 8,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  infoSection: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  value: {
    fontSize: 16,
    color: '#333',
  },
  priceValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  durationSection: {
    marginTop: 20,
    marginBottom: 20,
  },
  durationButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 10,
  },
  durationButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#f9f9f9',
  },
  durationButtonActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  durationButtonText: {
    fontSize: 14,
    color: '#333',
  },
  durationButtonTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  totalSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    marginBottom: 20,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  totalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  reserveButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  reserveButtonDisabled: {
    backgroundColor: '#ccc',
  },
  reserveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
