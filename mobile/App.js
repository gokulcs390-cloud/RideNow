
import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
} from 'react-native';

export default function App() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>RideNow</Text>
        <Text style={styles.subtitle}>
          Your ride, your choice!
        </Text>
      </View>

      <Text style={styles.heading}>
        Responsive Booking Layout
      </Text>

      <Text style={styles.sectionTitle}>
        Choose Your Ride
      </Text>

      <View style={styles.vehicleContainer}>
        <View style={styles.vehicleCard}>
          <Text style={styles.vehicleEmoji}>🏍️</Text>
          <Text style={styles.vehicleName}>Bike</Text>
          <Text style={styles.fare}>₹50 onwards</Text>
        </View>

        <View style={styles.vehicleCard}>
          <Text style={styles.vehicleEmoji}>🛺</Text>
          <Text style={styles.vehicleName}>Auto</Text>
          <Text style={styles.fare}>₹100 onwards</Text>
        </View>

        <View style={styles.vehicleCard}>
          <Text style={styles.vehicleEmoji}>🚗</Text>
          <Text style={styles.vehicleName}>Car</Text>
          <Text style={styles.fare}>₹200 onwards</Text>
        </View>

        <View style={styles.vehicleCard}>
          <Text style={styles.vehicleEmoji}>🚙</Text>
          <Text style={styles.vehicleName}>Premium</Text>
          <Text style={styles.fare}>₹300 onwards</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>
        Booking Details
      </Text>

      <View style={styles.bookingContainer}>
        <View style={styles.locationBox}>
          <Text style={styles.label}>Pickup Location</Text>
          <Text style={styles.location}>Enter pickup point</Text>
        </View>

        <View style={styles.locationBox}>
          <Text style={styles.label}>Drop Location</Text>
          <Text style={styles.location}>Enter destination</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 20,
  },
  header: {
    marginTop: 45,
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2563EB',
  },
  subtitle: {
    fontSize: 14,
    color: '#555555',
    marginTop: 5,
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#222222',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    marginTop: 15,
  },
  vehicleContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  vehicleCard: {
    width: '47%',
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 3,
  },
  vehicleEmoji: {
    fontSize: 35,
    marginBottom: 10,
  },
  vehicleName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2563EB',
  },
  fare: {
    fontSize: 13,
    color: '#16A34A',
    marginTop: 8,
  },
  bookingContainer: {
    flexDirection: 'column',
    gap: 12,
    marginBottom: 30,
  },
  locationBox: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    elevation: 2,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2563EB',
  },
  location: {
    fontSize: 14,
    color: '#777777',
    marginTop: 10,
  },
});
