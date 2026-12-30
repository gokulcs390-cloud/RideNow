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
  getFareEstimate,
} from '../services/rideService';

import { searchPlaces } from '../services/placeService';

import {
  geocodeAddress,
  reverseGeocode,
} from '../services/geocodingService';

import { calculateRoute } from '../services/routeService';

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

  const [locationLoading, setLocationLoading] = useState(false);
  const [locationStatus, setLocationStatus] = useState(
    'Location permission not requested'
  );
  const [currentLocation, setCurrentLocation] = useState(null);
  const [currentAddress, setCurrentAddress] = useState('');

  const mapRef = useRef(null);

  const [pickupCoordinates, setPickupCoordinates] = useState(null);
  const [dropCoordinates, setDropCoordinates] = useState(null);
  const [mapSelectionType, setMapSelectionType] = useState('pickup');

  const [reverseGeocodingLoading, setReverseGeocodingLoading] =
    useState(false);

  const [pickupSuggestions, setPickupSuggestions] = useState([]);
  const [dropSuggestions, setDropSuggestions] = useState([]);

  const [pickupSearching, setPickupSearching] = useState(false);
  const [dropSearching, setDropSearching] = useState(false);

  const [pickupGeocodeResults, setPickupGeocodeResults] = useState([]);
  const [dropGeocodeResults, setDropGeocodeResults] = useState([]);

  const [pickupGeocoding, setPickupGeocoding] = useState(false);
  const [dropGeocoding, setDropGeocoding] = useState(false);

  const [routeDetails, setRouteDetails] = useState(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState('');

  // Day 80 - Backend fare estimate state
  const [fareEstimate, setFareEstimate] = useState(null);
  const [fareLoading, setFareLoading] = useState(false);
  const [fareError, setFareError] = useState('');

  // Load profile, rides and tokens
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

  // Day 76 - Pickup autocomplete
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

        const results = await searchPlaces(pickup, currentLocation);

        if (active) {
          setPickupSuggestions(results);
        }
      } catch (err) {
        if (active) setPickupSuggestions([]);
      } finally {
        if (active) setPickupSearching(false);
      }
    }, 400);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [pickup, currentLocation]);

  // Day 76 - Drop autocomplete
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

        const results = await searchPlaces(drop, currentLocation);

        if (active) {
          setDropSuggestions(results);
        }
      } catch (err) {
        if (active) setDropSuggestions([]);
      } finally {
        if (active) setDropSearching(false);
      }
    }, 400);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [drop, currentLocation]);

  // Day 75 - Fit map markers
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

  // Day 80 - Request fare estimate from backend
  useEffect(() => {
    if (!routeDetails) {
      setFareEstimate(null);
      setFareError('');
      setFareLoading(false);
      return;
    }

    let active = true;

    const fetchFareEstimate = async () => {
      try {
        setFareLoading(true);
        setFareError('');
        setFareEstimate(null);

        const result = await getFareEstimate({
          vehicle_type: vehicleType,
          distance_km: Number(routeDetails.distance_km),
          duration_minutes: Number(routeDetails.duration_minutes),
        });

        if (active) {
          setFareEstimate(result);
        }
      } catch (err) {
        if (active) {
          setFareEstimate(null);
          setFareError(
            err.message || 'Unable to calculate fare estimate.'
          );
        }
      } finally {
        if (active) {
          setFareLoading(false);
        }
      }
    };

    fetchFareEstimate();

    return () => {
      active = false;
    };
  }, [routeDetails, vehicleType]);

  // Day 76 - Select pickup autocomplete result
  const handleSelectPickupPlace = (place) => {
    setPickup(place.address);
    setPickupSuggestions([]);
    setPickupGeocodeResults([]);

    setPickupCoordinates({
      latitude: Number(place.latitude),
      longitude: Number(place.longitude),
    });

    setRouteDetails(null);
    setFareEstimate(null);
    setFareError('');
    setDistance('');
    setRouteError('');
    setMapSelectionType('drop');
  };

  // Day 76 - Select drop autocomplete result
  const handleSelectDropPlace = (place) => {
    setDrop(place.address);
    setDropSuggestions([]);
    setDropGeocodeResults([]);

    setDropCoordinates({
      latitude: Number(place.latitude),
      longitude: Number(place.longitude),
    });

    setRouteDetails(null);
    setFareEstimate(null);
    setFareError('');
    setDistance('');
    setRouteError('');
  };

  // Day 77 - Convert pickup address to coordinates
  const handleGeocodePickup = async () => {
    if (pickup.trim().length < 3) {
      Alert.alert('Validation', 'Enter a valid pickup address.');
      return;
    }

    try {
      setPickupGeocoding(true);
      setPickupGeocodeResults([]);

      const results = await geocodeAddress(pickup);

      if (!Array.isArray(results) || results.length === 0) {
        Alert.alert('No Results', 'No matching pickup location found.');
        return;
      }

      setPickupGeocodeResults(results);
    } catch (err) {
      Alert.alert(
        'Geocoding Error',
        'Unable to convert pickup address into coordinates.'
      );
    } finally {
      setPickupGeocoding(false);
    }
  };

  // Day 77 - Convert drop address to coordinates
  const handleGeocodeDrop = async () => {
    if (drop.trim().length < 3) {
      Alert.alert('Validation', 'Enter a valid drop address.');
      return;
    }

    try {
      setDropGeocoding(true);
      setDropGeocodeResults([]);

      const results = await geocodeAddress(drop);

      if (!Array.isArray(results) || results.length === 0) {
        Alert.alert('No Results', 'No matching drop location found.');
        return;
      }

      setDropGeocodeResults(results);
    } catch (err) {
      Alert.alert(
        'Geocoding Error',
        'Unable to convert drop address into coordinates.'
      );
    } finally {
      setDropGeocoding(false);
    }
  };

  // Day 77 - Select geocoding result
  const handleSelectGeocodeResult = (result, type) => {
    const coordinates = {
      latitude: Number(result.latitude),
      longitude: Number(result.longitude),
    };

    if (
      !Number.isFinite(coordinates.latitude) ||
      !Number.isFinite(coordinates.longitude)
    ) {
      Alert.alert('Invalid Location', 'Coordinates are not valid.');
      return;
    }

    if (type === 'pickup') {
      setPickup(result.address);
      setPickupCoordinates(coordinates);
      setPickupGeocodeResults([]);
      setPickupSuggestions([]);
      setMapSelectionType('drop');
    } else {
      setDrop(result.address);
      setDropCoordinates(coordinates);
      setDropGeocodeResults([]);
      setDropSuggestions([]);
    }

    setRouteDetails(null);
    setFareEstimate(null);
    setFareError('');
    setDistance('');
    setRouteError('');
  };

  // Day 77 - Reverse geocode coordinates into address
  const updateAddressFromCoordinates = async (coordinates, type) => {
    try {
      setReverseGeocodingLoading(true);

      const result = await reverseGeocode(
        coordinates.latitude,
        coordinates.longitude
      );

      if (!result?.address) {
        throw new Error('Address not found');
      }

      if (type === 'pickup') {
        setPickup(result.address);
        setPickupCoordinates(coordinates);
        setPickupSuggestions([]);
        setPickupGeocodeResults([]);
      } else {
        setDrop(result.address);
        setDropCoordinates(coordinates);
        setDropSuggestions([]);
        setDropGeocodeResults([]);
      }

      setRouteDetails(null);
      setFareEstimate(null);
      setFareError('');
      setDistance('');
      setRouteError('');
    } catch (err) {
      Alert.alert(
        'Address Error',
        'Unable to find the address for this map location. Please try another location.'
      );
    } finally {
      setReverseGeocodingLoading(false);
    }
  };

  // Day 72 and Day 77 - Current GPS location and address
  const handleGetCurrentLocation = async () => {
    try {
      setLocationLoading(true);
      setLocationStatus('Requesting location permission...');
      setCurrentLocation(null);
      setCurrentAddress('');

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

      const coordinates = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      setCurrentLocation(coordinates);
      setLocationStatus('GPS location received. Finding address...');

      try {
        const result = await reverseGeocode(
          coordinates.latitude,
          coordinates.longitude
        );

        setCurrentAddress(result.address || 'Address not available');
        setLocationStatus('Current location and address received');
      } catch (addressError) {
        setCurrentAddress('Unable to find readable address');
        setLocationStatus(
          'GPS location received, but address lookup failed'
        );
      }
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

  // Day 75 and Day 77 - Map selection
  const handleMapPress = async (event) => {
    const coordinates = event.nativeEvent.coordinate;

    await updateAddressFromCoordinates(
      coordinates,
      mapSelectionType
    );

    if (mapSelectionType === 'pickup') {
      setMapSelectionType('drop');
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
    setPickup('');
    setDrop('');
    setDistance('');
    setRouteDetails(null);
    setFareEstimate(null);
    setFareError('');
    setRouteError('');
    setPickupSuggestions([]);
    setDropSuggestions([]);
    setPickupGeocodeResults([]);
    setDropGeocodeResults([]);
    setMapSelectionType('pickup');
  };

  // Day 78 - Calculate route distance and duration
  const handleCalculateRoute = async () => {
    if (!pickupCoordinates || !dropCoordinates) {
      Alert.alert(
        'Location Required',
        'Please select both pickup and drop coordinates first.'
      );
      return;
    }

    const sameCoordinates =
      Math.abs(
        pickupCoordinates.latitude - dropCoordinates.latitude
      ) < 0.0000001 &&
      Math.abs(
        pickupCoordinates.longitude - dropCoordinates.longitude
      ) < 0.0000001;

    if (sameCoordinates) {
      Alert.alert(
        'Invalid Route',
        'Pickup and drop GPS coordinates must be different.'
      );
      return;
    }

    try {
      setRouteLoading(true);
      setRouteError('');
      setRouteDetails(null);
      setFareEstimate(null);
      setFareError('');
      setDistance('');

      const result = await calculateRoute(
        pickupCoordinates,
        dropCoordinates,
        'motorcycle'
      );

      if (
        !result ||
        !Number.isFinite(Number(result.distance_km)) ||
        !Number.isFinite(Number(result.duration_minutes))
      ) {
        throw new Error('Invalid route response received.');
      }

      setRouteDetails(result);
      setDistance(String(result.distance_km));
    } catch (err) {
      setRouteError(
        err.response?.data?.message ||
        err.message ||
        'Unable to calculate route. Please try again.'
      );

      Alert.alert(
        'Route Calculation Failed',
        'Unable to calculate route distance and duration. Please try again.'
      );
    } finally {
      setRouteLoading(false);
    }
  };

  // Day 79 - Server-side fare calculation and booking
  const handleBooking = async () => {
    const pickupValue = pickup.trim();
    const dropValue = drop.trim();

    if (!pickupValue) {
      Alert.alert('Validation Error', 'Please enter pickup location');
      return;
    }

    if (!dropValue) {
      Alert.alert('Validation Error', 'Please enter drop location');
      return;
    }

    if (!pickupCoordinates || !dropCoordinates) {
      Alert.alert(
        'Location Required',
        'Please select valid pickup and drop locations with coordinates.'
      );
      return;
    }

    const pickupLat = Number(pickupCoordinates.latitude);
    const pickupLon = Number(pickupCoordinates.longitude);
    const dropLat = Number(dropCoordinates.latitude);
    const dropLon = Number(dropCoordinates.longitude);

    if (
      !Number.isFinite(pickupLat) ||
      !Number.isFinite(pickupLon) ||
      !Number.isFinite(dropLat) ||
      !Number.isFinite(dropLon)
    ) {
      Alert.alert(
        'Validation Error',
        'Pickup or drop GPS coordinates are invalid.'
      );
      return;
    }

    const sameCoordinates =
      Math.abs(pickupLat - dropLat) < 0.0000001 &&
      Math.abs(pickupLon - dropLon) < 0.0000001;

    if (sameCoordinates) {
      Alert.alert(
        'Validation Error',
        'Pickup and drop GPS coordinates must be different.'
      );
      return;
    }

    if (!routeDetails || !distance) {
      Alert.alert(
        'Route Required',
        'Please calculate the route distance before booking.'
      );
      return;
    }

    if (!fareEstimate) {
      Alert.alert(
        'Fare Estimate Required',
        'Please wait until the backend fare estimate is available.'
      );
      return;
    }

    const distanceValue = Number(distance);
    const durationValue = Number(routeDetails.duration_minutes);

    if (!Number.isFinite(distanceValue) || distanceValue <= 0) {
      Alert.alert(
        'Validation Error',
        'Calculated distance is invalid.'
      );
      return;
    }

    if (!Number.isFinite(durationValue) || durationValue < 0) {
      Alert.alert(
        'Validation Error',
        'Calculated duration is invalid.'
      );
      return;
    }

    const rideData = {
      pickup_location: pickupValue,
      drop_location: dropValue,
      pickup_latitude: pickupLat,
      pickup_longitude: pickupLon,
      drop_latitude: dropLat,
      drop_longitude: dropLon,
      distance: distanceValue,
      duration_minutes: durationValue,
      vehicle_type: vehicleType,
    };

    try {
      setBookingLoading(true);

      console.log('RideNow booking payload:', rideData);

      const createdRide = await createRideRequest(rideData);

      setPickup('');
      setDrop('');
      setDistance('');
      setRouteDetails(null);
      setFareEstimate(null);
      setFareError('');
      setRouteError('');

      setPickupCoordinates(null);
      setDropCoordinates(null);
      setPickupSuggestions([]);
      setDropSuggestions([]);
      setPickupGeocodeResults([]);
      setDropGeocodeResults([]);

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
        `Distance: ${distanceValue} KM\n` +
        `Duration: ${durationValue} minutes\n` +
        `Fare: ₹${createdRide.fare}\n` +
        `Status: ${createdRide.status}`
      );
    } catch (err) {
      console.error('Ride booking failed:', err);

      const errorData = err.response?.data;

      let errorMessage =
        err.message || 'Unable to book ride. Please try again.';

      if (errorData) {
        if (typeof errorData === 'string') {
          errorMessage = errorData;
        } else if (typeof errorData === 'object') {
          errorMessage = Object.entries(errorData)
            .map(([field, messages]) => {
              let message;

              if (Array.isArray(messages)) {
                message = messages
                  .map((item) =>
                    typeof item === 'object'
                      ? JSON.stringify(item)
                      : String(item)
                  )
                  .join(', ');
              } else if (
                typeof messages === 'object' &&
                messages !== null
              ) {
                message = JSON.stringify(messages);
              } else {
                message = String(messages);
              }

              return `${field}: ${message}`;
            })
            .join('\n');
        }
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

  // Day 76 - Autocomplete suggestion component
  const renderPlaceSuggestions = (
    suggestions,
    searching,
    onSelect
  ) => {
    if (searching) {
      return (
        <View style={styles.searchStatus}>
          <ActivityIndicator
            size="small"
            color={theme.colors.primary}
          />
          <Text style={styles.suggestionText}>
            Searching places...
          </Text>
        </View>
      );
    }

    if (suggestions.length === 0) return null;

    return (
      <View style={styles.suggestionsContainer}>
        {suggestions.map((place, index) => (
          <Pressable
            key={place.id || `${place.address}-${index}`}
            style={styles.suggestionItem}
            onPress={() => onSelect(place)}
          >
            <Text style={styles.suggestionName}>
              {place.name}
            </Text>
            <Text style={styles.suggestionAddress}>
              {place.address}
            </Text>
          </Pressable>
        ))}
      </View>
    );
  };

  // Day 77 - Geocoding result component
  const renderGeocodeResults = (results, type) => {
    if (!results || results.length === 0) return null;

    return (
      <View style={styles.suggestionsContainer}>
        <Text style={styles.resultsHeading}>
          Select the correct location:
        </Text>

        {results.map((result, index) => (
          <Pressable
            key={`${result.latitude}-${result.longitude}-${index}`}
            style={styles.suggestionItem}
            onPress={() => handleSelectGeocodeResult(result, type)}
          >
            <Text style={styles.suggestionName}>
              {result.name || result.address}
            </Text>

            <Text style={styles.suggestionAddress}>
              {result.address}
            </Text>

            <Text style={styles.coordinateText}>
              Lat: {Number(result.latitude).toFixed(6)} | Lon: {Number(result.longitude).toFixed(6)}
            </Text>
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

        {/* Day 72 to Day 77 - Location and Map */}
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

              <Text style={styles.description}>
                Address: {currentAddress || 'Finding address...'}
              </Text>

              <Text style={styles.title}>
                Select Pickup and Drop on Map
              </Text>

              <Text style={styles.description}>
                Current selection: {mapSelectionType === 'pickup' ? 'Pickup Location' : 'Drop Location'}
              </Text>

              {reverseGeocodingLoading && (
                <View style={styles.searchStatus}>
                  <ActivityIndicator
                    size="small"
                    color={theme.colors.primary}
                  />
                  <Text style={styles.suggestionText}>
                    Finding address...
                  </Text>
                </View>
              )}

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
                      description={pickup || 'Passenger pickup point'}
                      pinColor="green"
                    />
                  )}

                  {dropCoordinates && (
                    <Marker
                      coordinate={dropCoordinates}
                      title="Drop Location"
                      description={drop || 'Passenger destination'}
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
            <Text style={styles.description}>
              Loading profile...
            </Text>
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

          <Text style={styles.fieldLabel}>Pickup Location</Text>

          <CustomInput
            placeholder="Search pickup location"
            value={pickup}
            onChangeText={(value) => {
              setPickup(value);
              setPickupCoordinates(null);
              setPickupSuggestions([]);
              setPickupGeocodeResults([]);
              setRouteDetails(null);
              setFareEstimate(null);
              setFareError('');
              setDistance('');
              setRouteError('');
            }}
            autoCapitalize="words"
          />

          {renderPlaceSuggestions(
            pickupSuggestions,
            pickupSearching,
            handleSelectPickupPlace
          )}

          <CustomButton
            title={
              pickupGeocoding
                ? 'Finding Pickup Coordinates...'
                : 'Convert Pickup Address to Coordinates'
            }
            onPress={handleGeocodePickup}
            backgroundColor={theme.colors.gray}
          />

          {renderGeocodeResults(pickupGeocodeResults, 'pickup')}

          <Text style={styles.fieldLabel}>Drop Location</Text>

          <CustomInput
            placeholder="Search drop location"
            value={drop}
            onChangeText={(value) => {
              setDrop(value);
              setDropCoordinates(null);
              setDropSuggestions([]);
              setDropGeocodeResults([]);
              setRouteDetails(null);
              setFareEstimate(null);
              setFareError('');
              setDistance('');
              setRouteError('');
            }}
            autoCapitalize="words"
          />

          {renderPlaceSuggestions(
            dropSuggestions,
            dropSearching,
            handleSelectDropPlace
          )}

          <CustomButton
            title={
              dropGeocoding
                ? 'Finding Drop Coordinates...'
                : 'Convert Drop Address to Coordinates'
            }
            onPress={handleGeocodeDrop}
            backgroundColor={theme.colors.gray}
          />

          {renderGeocodeResults(dropGeocodeResults, 'drop')}

          {/* Day 78 - Route calculation */}
          <Text style={styles.title}>Route Details</Text>

          <CustomButton
            title={
              routeLoading
                ? 'Calculating Route...'
                : 'Calculate Route Distance & Time'
            }
            onPress={handleCalculateRoute}
            backgroundColor={theme.colors.primary}
          />

          {routeLoading && (
            <View style={styles.searchStatus}>
              <ActivityIndicator
                size="small"
                color={theme.colors.primary}
              />
              <Text style={styles.suggestionText}>
                Calculating route distance and duration...
              </Text>
            </View>
          )}

          {routeError ? (
            <Text style={styles.error}>{routeError}</Text>
          ) : null}

          {routeDetails && (
            <>
              <Text style={styles.description}>
                Distance: {Number(routeDetails.distance_km).toFixed(2)} KM
              </Text>

              <Text style={styles.description}>
                Estimated Duration: {routeDetails.duration_minutes} minutes
              </Text>

              <Text style={styles.description}>
                Travel Mode: {routeDetails.mode || 'motorcycle'}
              </Text>
            </>
          )}

          <Text style={styles.description}>Select Vehicle:</Text>

          <CustomButton
            title="Bike - ₹30 Base + ₹8/KM + ₹0.50/Min"
            backgroundColor={
              vehicleType === 'Bike'
                ? theme.colors.primary
                : theme.colors.gray
            }
            onPress={() => setVehicleType('Bike')}
          />

          <CustomButton
            title="Auto - ₹50 Base + ₹12/KM + ₹1/Min"
            backgroundColor={
              vehicleType === 'Auto'
                ? theme.colors.primary
                : theme.colors.gray
            }
            onPress={() => setVehicleType('Auto')}
          />

          <CustomButton
            title="Car - ₹100 Base + ₹15/KM + ₹1.50/Min"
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

          {/* Day 80 - Backend Fare Estimate */}
          <Text style={styles.title}>Fare Estimate</Text>

          {fareLoading ? (
            <View style={styles.searchStatus}>
              <ActivityIndicator
                size="small"
                color={theme.colors.primary}
              />
              <Text style={styles.suggestionText}>
                Getting fare estimate from RideNow server...
              </Text>
            </View>
          ) : fareError ? (
            <Text style={styles.error}>
              Fare Estimate Error: {fareError}
            </Text>
          ) : fareEstimate ? (
            <>
              <Text style={styles.description}>
                Base Fare: ₹{Number(fareEstimate.base_fare).toFixed(2)}
              </Text>

              <Text style={styles.description}>
                Distance Charge: ₹{Number(fareEstimate.distance_charge).toFixed(2)}
              </Text>

              <Text style={styles.description}>
                Time Charge: ₹{Number(fareEstimate.time_charge).toFixed(2)}
              </Text>

              <Text style={styles.fare}>
                Estimated Customer Fare: ₹{Number(fareEstimate.customer_fare).toFixed(2)}
              </Text>

              <Text style={styles.description}>
                RideNow Commission (4%): ₹{Number(fareEstimate.ridenow_commission).toFixed(2)}
              </Text>

              <Text style={styles.description}>
                Driver Earnings (96%): ₹{Number(fareEstimate.driver_earnings).toFixed(2)}
              </Text>
            </>
          ) : (
            <Text style={styles.description}>
              Calculate your route to get the backend fare estimate.
            </Text>
          )}

          <Text style={styles.description}>
            Final fare will be verified and calculated again by RideNow server during booking.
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
  resultsHeading: {
    fontSize: 14,
    fontWeight: 'bold',
    color: theme.colors.black,
    padding: 10,
  },
  coordinateText: {
    fontSize: 11,
    color: theme.colors.primary,
    marginTop: 5,
  },
});
