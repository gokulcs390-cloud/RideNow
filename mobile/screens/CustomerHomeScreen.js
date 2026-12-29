
import React, { useState, useEffect, useRef } from 'react';
import {
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  View,
  Pressable,
  ActivityIndicator,
} from 'react-native';

import * as Location from 'expo-location';
import MapView, { Marker, UrlTile } from 'react-native-maps';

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

// Day 76 - Backend Places Autocomplete
import { searchPlaces } from '../services/placeService';

const FARE_RATES = {
  Bike: 12,
  Auto: 15,
  Car: 20,
};

const CARTO_API_KEY = process.env.EXPO_PUBLIC_CARTO_API_KEY;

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

  // Day 75 - Map camera and marker states
  const mapRef = useRef(null);

  const [pickupCoordinates, setPickupCoordinates] = useState(null);
  const [dropCoordinates, setDropCoordinates] = useState(null);
  const [mapSelectionType, setMapSelectionType] = useState('pickup');

  // Day 76 - Places autocomplete states
  const [pickupSuggestions, setPickupSuggestions] = useState([]);
  const [dropSuggestions, setDropSuggestions] = useState([]);

  const [pickupSearching, setPickupSearching] = useState(false);
  const [dropSearching, setDropSearching] = useState(false);

  // Load profile, rides and secure tokens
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
        setRides(Array.isArray(data.results) ? data.results : []);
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

  // Day 76 - Search pickup places
  useEffect(() => {
    if (pickup.trim().length < 3) {
      setPickupSuggestions([]);
      setPickupSearching(false);
      return;
    }

    let active = true;

    const timer = setTimeout(async () => {
      try {
        setPickupSearching(true);

        const results = await searchPlaces(
          pickup,
          currentLocation
        );

        if (active) {
          setPickupSuggestions(results);
        }
      } catch (err) {
        if (active) {
          setPickupSuggestions([]);
        }
      } finally {
        if (active) {
          setPickupSearching(false);
        }
      }
    }, 400);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [pickup, currentLocation]);

  // Day 76 - Search drop places
  useEffect(() => {
    if (drop.trim().length < 3) {
      setDropSuggestions([]);
      setDropSearching(false);
      return;
    }

    let active = true;

    const timer = setTimeout(async () => {
      try {
        setDropSearching(true);

        const results = await searchPlaces(
          drop,
          currentLocation
        );

        if (active) {
          setDropSuggestions(results);
        }
      } catch (err) {
        if (active) {
          setDropSuggestions([]);
        }
      } finally {
        if (active) {
          setDropSearching(false);
        }
      }
    }, 400);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [drop, currentLocation]);

  // Day 75 - Automatically fit pickup and drop markers
  useEffect(() => {
    if (pickupCoordinates && dropCoordinates && mapRef.current) {
      mapRef.current.fitToCoordinates(
        [pickupCoordinates, dropCoordinates],
        {
          edgePadding: {
            top: 60,
            right: 60,
            bottom: 60,
            left: 60,
          },
          animated: true,
        }
      );
    } else {
      const coordinates = pickupCoordinates || dropCoordinates;

      if (coordinates && mapRef.current) {
        mapRef.current.animateToRegion(
          {
            ...coordinates,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          },
          700
        );
      }
    }
  }, [pickupCoordinates, dropCoordinates]);

  // Day 76 - Select pickup suggestion
  const handleSelectPickupPlace = (place) => {
    setPickup(place.address);
    setPickupSuggestions([]);

    setPickupCoordinates({
      latitude: place.latitude,
      longitude: place.longitude,
    });

    setMapSelectionType('drop');
  };

  // Day 76 - Select drop suggestion
  const handleSelectDropPlace = (place) => {
    setDrop(place.address);
    setDropSuggestions([]);

    setDropCoordinates({
      latitude: place.latitude,
      longitude: place.longitude,
    });
  };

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

  // Day 75 - Select pickup or drop by tapping the map
  const handleMapPress = (event) => {
    const coordinates = event.nativeEvent.coordinate;

    if (mapSelectionType === 'pickup') {
      setPickupCoordinates(coordinates);
      setMapSelectionType('drop');
    } else {
      setDropCoordinates(coordinates);
    }
  };

  const handleSelectPickup = () => {
    setMapSelectionType('pickup');
  };

  const handleSelectDrop = () => {
    setMapSelectionType('drop');
  };

  const handleClearMarkers = () => {
    setPickupCoordinates(null);
    setDropCoordinates(null);
    setMapSelectionType('pickup');
  };

  // Booking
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

      setPickupCoordinates(null);
      setDropCoordinates(null);
      setPickupSuggestions([]);
      setDropSuggestions([]);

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

  // Logout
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

  // Day 76 - Reusable place suggestions
  const renderPlaceSuggestions = (
    suggestions,
    searching,
    onSelect
  ) => {
    if (searching) {
      return (
        <View style={styles.searchStatus}>
          <ActivityIndicator size="small" color={theme.colors.primary} />
          <Text style={styles.suggestionText}>Searching places...</Text>
        </View>
      );
    }

    if (suggestions.length === 0) {
      return null;
    }

    return (
      <View style={styles.suggestionsContainer}>
        {suggestions.map((place) => (
          <Pressable
            key={place.id}
            style={styles.suggestionItem}
            onPress={() => onSelect(place)}
          >
            <Text style={styles.suggestionName}>{place.name}</Text>
            <Text style={styles.suggestionAddress}>{place.address}</Text>
          </Pressable>
        ))}
      </View>
    );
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

        {/* Day 72, 73, 74, 75 and 76 - Location and Map */}
        <CustomCard>
          <Text style={styles.title}>Current Location</Text>

          <Text style={styles.description}>{locationStatus}</Text>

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
                Select Pickup and Drop on Map
              </Text>

              <Text style={styles.description}>
                Current selection: {mapSelectionType === 'pickup' ? 'Pickup Location' : 'Drop Location'}
              </Text>

              <CustomButton
                title="Select Pickup Location"
                backgroundColor={
                  mapSelectionType === 'pickup'
                    ? theme.colors.primary
                    : theme.colors.gray
                }
                onPress={handleSelectPickup}
              />

              <CustomButton
                title="Select Drop Location"
                backgroundColor={
                  mapSelectionType === 'drop'
                    ? theme.colors.danger
                    : theme.colors.gray
                }
                onPress={handleSelectDrop}
              />

              <CustomButton
                title="Clear Selected Markers"
                backgroundColor={theme.colors.gray}
                onPress={handleClearMarkers}
              />

              <Text style={styles.description}>
                Tap anywhere on the map to place the selected marker.
              </Text>

              <View style={styles.mapContainer}>
                <MapView
                  ref={mapRef}
                  style={styles.map}
                  mapType="none"
                  initialRegion={{
                    latitude: currentLocation.latitude,
                    longitude: currentLocation.longitude,
                    latitudeDelta: 0.01,
                    longitudeDelta: 0.01,
                  }}
                  onPress={handleMapPress}
                  showsUserLocation={true}
                  showsMyLocationButton={true}
                >
                  {CARTO_API_KEY ? (
                    <UrlTile
                      urlTemplate={`https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png?key=${CARTO_API_KEY}`}
                      maximumZ={20}
                      tileSize={256}
                      zIndex={-1}
                    />
                  ) : null}

                  {pickupCoordinates && (
                    <Marker
                      coordinate={pickupCoordinates}
                      title="Pickup Location"
                      description="Passenger pickup point"
                      pinColor="green"
                    />
                  )}

                  {dropCoordinates && (
                    <Marker
                      coordinate={dropCoordinates}
                      title="Drop Location"
                      description="Passenger destination"
                      pinColor="red"
                    />
                  )}
                </MapView>
              </View>

              <Text style={styles.mapAttribution}>
                © OpenStreetMap contributors, © CARTO
              </Text>

              {!CARTO_API_KEY && (
                <Text style={styles.error}>
                  CARTO API key not found. Please check mobile/.env.
                </Text>
              )}

              <Text style={styles.title}>Selected Coordinates</Text>

              <Text style={styles.description}>
                Pickup: {pickupCoordinates
                  ? `${pickupCoordinates.latitude.toFixed(6)}, ${pickupCoordinates.longitude.toFixed(6)}`
                  : 'Not selected'}
              </Text>

              <Text style={styles.description}>
                Drop: {dropCoordinates
                  ? `${dropCoordinates.latitude.toFixed(6)}, ${dropCoordinates.longitude.toFixed(6)}`
                  : 'Not selected'}
              </Text>
            </>
          )}
        </CustomCard>

        {/* Profile */}
        <CustomCard>
          <Text style={styles.title}>My Profile</Text>

          {profileLoading ? (
            <Text style={styles.description}>Loading profile...</Text>
          ) : profileError ? (
            <Text style={styles.error}>{profileError}</Text>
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

        {/* Secure Storage */}
        <CustomCard>
          <Text style={styles.title}>Secure Storage Status</Text>
          <Text style={styles.description}>{tokenStatus}</Text>
        </CustomCard>

        {/* Booking */}
        <CustomCard>
          <Text style={styles.title}>Book Your Ride</Text>

          {/* Day 76 - Pickup autocomplete */}
          <Text style={styles.fieldLabel}>Pickup Location</Text>

          <CustomInput
            placeholder="Search pickup location"
            value={pickup}
            onChangeText={(value) => {
              setPickup(value);
              setPickupCoordinates(null);
              setPickupSuggestions([]);
            }}
            autoCapitalize="words"
          />

          {renderPlaceSuggestions(
            pickupSuggestions,
            pickupSearching,
            handleSelectPickupPlace
          )}

          {/* Day 76 - Drop autocomplete */}
          <Text style={styles.fieldLabel}>Drop Location</Text>

          <CustomInput
            placeholder="Search drop location"
            value={drop}
            onChangeText={(value) => {
              setDrop(value);
              setDropCoordinates(null);
              setDropSuggestions([]);
            }}
            autoCapitalize="words"
          />

          {renderPlaceSuggestions(
            dropSuggestions,
            dropSearching,
            handleSelectDropPlace
          )}

          <CustomInput
            placeholder="Distance in KM"
            value={distance}
            onChangeText={setDistance}
            keyboardType="decimal-pad"
          />

          <Text style={styles.description}>Select Vehicle:</Text>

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
            title={bookingLoading ? 'Booking...' : 'Book Ride'}
            onPress={handleBooking}
          />
        </CustomCard>

        {/* Ride History */}
        <CustomCard>
          <Text style={styles.title}>My Rides</Text>

          <RideState
            loading={loading}
            error={error}
            empty={!loading && !error && rides.length === 0}
          />

          {!loading && !error && rides.length > 0 && (
            <>
              {rides.map((ride) => (
                <Text key={ride.id} style={styles.description}>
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
  fieldLabel: {
    fontSize: theme.fontSize.medium,
    fontWeight: 'bold',
    color: theme.colors.black,
    marginBottom: 6,
    marginTop: 8,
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
    height: 300,
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
    marginVertical: 10,
  },
  map: {
    flex: 1,
  },
  mapAttribution: {
    fontSize: 11,
    color: theme.colors.gray,
    textAlign: 'center',
    marginBottom: 8,
  },
  searchStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
  },
  suggestionText: {
    fontSize: 13,
    color: theme.colors.gray,
    marginLeft: 8,
  },
  suggestionsContainer: {
    borderWidth: 1,
    borderColor: '#cccccc',
    borderRadius: 8,
    marginBottom: 12,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
  },
  suggestionItem: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eeeeee',
  },
  suggestionName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#222222',
  },
  suggestionAddress: {
    fontSize: 12,
    color: '#666666',
    marginTop: 4,
  },
});
