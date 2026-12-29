
import React, { useState, useEffect } from 'react';
import {
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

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
import { getRideHistory } from '../services/rideService';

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

  const [tokenStatus, setTokenStatus] = useState('Checking...');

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

  const handleBooking = () => {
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

    const newRide = {
      id: Date.now(),
      pickup: pickup.trim(),
      drop: drop.trim(),
      distance: distanceValue,
    };

    setRides(previousRides => [...previousRides, newRide]);

    setPickup('');
    setDrop('');
    setDistance('');

    Alert.alert('Success', 'Booking form validation successful!');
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

          <CustomButton
            title="Book Ride"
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
  error: {
    fontSize: theme.fontSize.medium,
    color: theme.colors.danger,
  },
});
