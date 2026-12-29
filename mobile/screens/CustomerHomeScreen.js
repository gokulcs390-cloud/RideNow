
import React, { useState, useEffect } from 'react';
import {
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
} from 'react-native';

import * as Location from 'expo-location';
import MapView, { Marker } from 'react-native-maps';

import CustomButton from '../components/CustomButton';
import CustomInput from '../components/CustomInput';
import CustomCard from '../components/CustomCard';
import RideState from '../components/RideState';
import theme from '../theme/theme';

import {
  getAccessToken,
  getRefreshToken,
  deleteTokens,
} from '../services/tokenStorage';

import { getUserProfile } from '../services/profileService';

import {
  getRideHistory,
  createRideRequest,
} from '../services/rideService';

const FARE_RATES = {
  Bike: 12,
  Auto: 15,
  Car: 20,
};

export default function CustomerHomeScreen({ navigation }) {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState('');

  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [distance, setDistance] = useState('');

  const [vehicleType, setVehicleType] = useState('Bike');
  const [bookingLoading, setBookingLoading] = useState(false);

  const [tokenStatus, setTokenStatus] = useState('Checking...');

  // Day 72 - Location permission states
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationStatus, setLocationStatus] = useState(
    'Location permission not requested'
  );
  const [currentLocation, setCurrentLocation] = useState(null);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        setProfileLoading(true);
        setProfileError('');

        const data = await getUserProfile();
        setProfile(data);
      } catch (err) {
        setProfileError('Unable to load profile details.');
      } finally {
        setProfileLoading(false);
      }
    };

    const loadRides = async () => {
      try {
        setLoading(true);
        setError('');

        const data = await getRideHistory();

        setRides(
          Array.isArray(data.results) ? data.results : []
        );
      } catch (err) {
        setError('Unable to load rides. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    const verifyTokens = async () => {
      try {
        const accessToken = await getAccessToken();
        const refreshToken = await getRefreshToken();

        if (accessToken && refreshToken) {
          setTokenStatus('Secure tokens saved successfully');
        } else {
          setTokenStatus('Secure tokens not found');
        }
      } catch (err) {
        setTokenStatus('Token verification failed');
      }
    };

    loadProfile();
    loadRides();
    verifyTokens();
  }, []);

  // Day 72 - Request location permission
  const handleGetCurrentLocation = async () => {
    try {
      setLocationLoading(true);
      setLocationStatus('Requesting location permission...');
      setCurrentLocation(null);

      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        setLocationStatus('Location permission denied');

        Alert.alert(
          'Permission Denied',
          'Location permission denied. Please enable location access in Settings.'
        );

        return;
      }

      setLocationStatus('Permission granted. Getting location...');

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setCurrentLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      setLocationStatus('Location permission granted successfully');

    } catch (err) {
      setLocationStatus('Unable to get current location');

      Alert.alert(
        'Location Error',
        'Unable to get your current location. Please try again.'
      );
    } finally {
      setLocationLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!pickup.trim()) {
      Alert.alert('Validation Error', 'Please enter pickup location');
      return;
    }

    if (!drop.trim()) {
      Alert.alert('Validation Error', 'Please enter drop location');
      return;
    }

    if (pickup.trim().toLowerCase() === drop.trim().toLowerCase()) {
      Alert.alert(
        'Validation Error',
        'Pickup and drop locations must be different'
      );
      return;
    }

    if (!distance.trim()) {
      Alert.alert('Validation Error', 'Please enter distance');
      return;
    }

    const distanceValue = Number(distance);

    if (!Number.isFinite(distanceValue) || distanceValue <= 0) {
      Alert.alert(
        'Validation Error',
        'Distance must be a number greater than zero'
      );
      return;
    }

    const fare = distanceValue * FARE_RATES[vehicleType];

    const rideData = {
      pickup_location: pickup.trim(),
      drop_location: drop.trim(),
      distance: distanceValue,
      fare: fare,
      vehicle_type: vehicleType,
    };

    try {
      setBookingLoading(true);

      const createdRide = await createRideRequest(rideData);

      setPickup('');
      setDrop('');
      setDistance('');

      try {
        setLoading(true);
        setError('');

        const updatedHistory = await getRideHistory();

        setRides(
          Array.isArray(updatedHistory.results)
            ? updatedHistory.results
            : []
        );
      } catch (historyError) {
        setError('Ride booked, but unable to refresh ride history.');
      } finally {
        setLoading(false);
      }

      Alert.alert(
        'Booking Successful!',
        `Ride ID: ${createdRide.id}\n` +
        `Vehicle: ${createdRide.vehicle_type || vehicleType}\n` +
        `Fare: ₹${createdRide.fare}\n` +
        `Status: ${createdRide.status}`
      );

    } catch (err) {
      const errorData = err.response?.data;

      let errorMessage = 'Unable to book ride. Please try again.';

      if (typeof errorData === 'object' && errorData !== null) {
        errorMessage = Object.entries(errorData)
          .map(([field, messages]) => {
            const message = Array.isArray(messages)
              ? messages.join(', ')
              : String(messages);

            return `${field}: ${message}`;
          })
          .join('\n');
      } else if (typeof errorData === 'string') {
        errorMessage = errorData;
      }

      Alert.alert('Booking Failed', errorMessage);

    } finally {
      setBookingLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const deleted = await deleteTokens();

      if (!deleted) {
        Alert.alert(
          'Logout Error',
          'Unable to remove secure tokens. Please try again.'
        );
        return;
      }

      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (err) {
      Alert.alert('Logout Error', 'Unable to logout safely.');
    }
  };

  const estimatedFare =
    Number(distance) > 0
      ? Number(distance) * FARE_RATES[vehicleType]
      : 0;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.logo}>RideNow</Text>

        <Text style={styles.heading}>Customer Dashboard</Text>

        <CustomCard>
          <Text style={styles.title}>Welcome!</Text>
          <Text style={styles.description}>
            Book your ride quickly and safely.
          </Text>
        </CustomCard>

        {/* Day 72 - Location Permission */}
        {/* Day 73 - Current Location Map */}
        <CustomCard>
          <Text style={styles.title}>Current Location</Text>

          <Text style={styles.description}>
            {locationStatus}
          </Text>

          <CustomButton
            title={
              locationLoading
                ? 'Getting Location...'
                : 'Get Current Location'
            }
            onPress={handleGetCurrentLocation}
          />

          {currentLocation && (
            <>
              <Text style={styles.description}>
                Latitude: {currentLocation.latitude}
              </Text>

              <Text style={styles.description}>
                Longitude: {currentLocation.longitude}
              </Text>

              <Text style={styles.title}>
                Your Location on Map
              </Text>

              <View style={styles.mapContainer}>
                <MapView
                  style={styles.map}
                  region={{
                    latitude: currentLocation.latitude,
                    longitude: currentLocation.longitude,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                  }}
                  showsUserLocation={true}
                  showsMyLocationButton={true}
                >
                  <Marker
                    coordinate={{
                      latitude: currentLocation.latitude,
                      longitude: currentLocation.longitude,
                    }}
                    title="Your Current Location"
                    description="You are here"
                  />
                </MapView>
              </View>
            </>
          )}
        </CustomCard>

        <CustomCard>
          <Text style={styles.title}>My Profile</Text>

          {profileLoading ? (
            <Text style={styles.description}>
              Loading profile...
            </Text>
          ) : profileError ? (
            <Text style={styles.error}>
              {profileError}
            </Text>
          ) : profile ? (
            <>
              <Text style={styles.description}>
                Username: {profile.username}
              </Text>

              <Text style={styles.description}>
                Email: {profile.email}
              </Text>

              <Text style={styles.description}>
                Phone: {profile.phone || 'Not provided'}
              </Text>

              <Text style={styles.description}>
                Role: {profile.role}
              </Text>
            </>
          ) : null}
        </CustomCard>

        <CustomCard>
          <Text style={styles.title}>Secure Storage Status</Text>
          <Text style={styles.description}>
            {tokenStatus}
          </Text>
        </CustomCard>

        <CustomCard>
          <Text style={styles.title}>Book Your Ride</Text>

          <CustomInput
            placeholder="Pickup Location"
            value={pickup}
            onChangeText={setPickup}
            autoCapitalize="words"
          />

          <CustomInput
            placeholder="Drop Location"
            value={drop}
            onChangeText={setDrop}
            autoCapitalize="words"
          />

          <CustomInput
            placeholder="Distance in KM"
            value={distance}
            onChangeText={setDistance}
            keyboardType="decimal-pad"
          />

          <Text style={styles.description}>
            Select Vehicle:
          </Text>

          <CustomButton
            title="Bike - ₹12/KM"
            backgroundColor={
              vehicleType === 'Bike'
                ? theme.colors.primary
                : theme.colors.gray
            }
            onPress={() => setVehicleType('Bike')}
          />

          <CustomButton
            title="Auto - ₹15/KM"
            backgroundColor={
              vehicleType === 'Auto'
                ? theme.colors.primary
                : theme.colors.gray
            }
            onPress={() => setVehicleType('Auto')}
          />

          <CustomButton
            title="Car - ₹20/KM"
            backgroundColor={
              vehicleType === 'Car'
                ? theme.colors.primary
                : theme.colors.gray
            }
            onPress={() => setVehicleType('Car')}
          />

          <Text style={styles.fare}>
            Selected Vehicle: {vehicleType}
          </Text>

          <Text style={styles.fare}>
            Estimated Fare: ₹{estimatedFare.toFixed(2)}
          </Text>

          <CustomButton
            title={
              bookingLoading ? 'Booking...' : 'Book Ride'
            }
            onPress={handleBooking}
          />
        </CustomCard>

        <CustomCard>
          <Text style={styles.title}>My Rides</Text>

          <RideState
            loading={loading}
            error={error}
            empty={!loading && !error && rides.length === 0}
          />

          {!loading && !error && rides.length > 0 && (
            <>
              {rides.map(ride => (
                <Text
                  key={ride.id}
                  style={styles.description}
                >
                  Ride #{ride.id}{'\n'}
                  {ride.pickup_location} → {ride.drop_location}{'\n'}
                  {ride.distance} KM | ₹{ride.fare}{'\n'}
                  Vehicle: {ride.vehicle_type || 'Not specified'}{'\n'}
                  Status: {ride.status}
                </Text>
              ))}
            </>
          )}
        </CustomCard>

        <CustomButton
          title="Logout"
          backgroundColor={theme.colors.danger}
          onPress={handleLogout}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    padding: theme.spacing.large,
    paddingBottom: theme.spacing.extraLarge,
  },
  logo: {
    fontSize: theme.fontSize.title,
    fontWeight: 'bold',
    color: theme.colors.primary,
    textAlign: 'center',
    marginBottom: theme.spacing.medium,
  },
  heading: {
    fontSize: theme.fontSize.heading,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: theme.spacing.medium,
    color: theme.colors.black,
  },
  title: {
    fontSize: theme.fontSize.large,
    fontWeight: 'bold',
    color: theme.colors.black,
    marginBottom: theme.spacing.small,
  },
  description: {
    fontSize: theme.fontSize.medium,
    color: theme.colors.gray,
    marginBottom: theme.spacing.small,
  },
  fare: {
    fontSize: theme.fontSize.medium,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: theme.spacing.small,
  },
  error: {
    fontSize: theme.fontSize.medium,
    color: theme.colors.danger,
  },
  mapContainer: {
    height: 250,
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    marginVertical: 10,
  },
  map: {
    flex: 1,
  },
});
