
import React, { useState, useEffect, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';

import CustomButton from '../components/CustomButton';
import CustomCard from '../components/CustomCard';
import theme from '../theme/theme';
import api from '../services/api';

export default function DriverHomeScreen({ navigation }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [processingRideId, setProcessingRideId] = useState(null);

  // =====================================
  // FETCH INCOMING RIDE REQUESTS
  // =====================================

  const fetchIncomingRequests = useCallback(async (showLoader = false) => {
    try {
      if (showLoader) {
        setLoading(true);
      }

      setError('');

      const response = await api.get(
        '/api/driver/incoming-requests/'
      );

      setRequests(response.data.requests || []);

    } catch (err) {
      console.log(
        'Incoming requests error:',
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
        'Unable to load incoming requests.'
      );

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchIncomingRequests(true);
  }, [fetchIncomingRequests]);

  // =====================================
  // REFRESH REQUESTS
  // =====================================

  const handleRefresh = () => {
    setRefreshing(true);
    fetchIncomingRequests();
  };

  // =====================================
  // DAY 70 - ACCEPT / REJECT RIDE
  // =====================================

  const handleRideAction = async (rideId, action) => {
    try {
      setProcessingRideId(rideId);

      const response = await api.post(
        `/api/driver/rides/${rideId}/${action}/`
      );

      Alert.alert(
        'RideNow',
        response.data.message ||
        `Ride ${action} successful.`
      );

      await fetchIncomingRequests();

    } catch (err) {
      console.log(
        `${action} ride error:`,
        err.response?.data || err.message
      );

      Alert.alert(
        'Ride Action Failed',
        err.response?.data?.message ||
        'Unable to process ride. Please try again.'
      );

    } finally {
      setProcessingRideId(null);
    }
  };

  // =====================================
  // ACCEPT RIDE
  // =====================================

  const handleAcceptRide = (rideId) => {
    Alert.alert(
      'Accept Ride',
      `Are you sure you want to accept Ride #${rideId}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Accept',
          onPress: () => handleRideAction(rideId, 'accept'),
        },
      ]
    );
  };

  // =====================================
  // REJECT RIDE
  // =====================================

  const handleRejectRide = (rideId) => {
    Alert.alert(
      'Reject Ride',
      `Are you sure you want to reject Ride #${rideId}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: () => handleRideAction(rideId, 'reject'),
        },
      ]
    );
  };

  // =====================================
  // SCREEN UI
  // =====================================

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
        />
      }
    >
      <Text style={styles.logo}>RideNow</Text>

      <Text style={styles.heading}>Driver Dashboard</Text>

      <CustomCard>
        <Text style={styles.title}>Welcome, Driver!</Text>

        <Text style={styles.description}>
          Manage your rides and start earning with RideNow.
        </Text>
      </CustomCard>

      <CustomCard>
        <Text style={styles.title}>Driver Status</Text>

        <Text style={styles.status}>Ready to Drive</Text>
      </CustomCard>

      {/* INCOMING REQUEST HEADER */}

      <View style={styles.requestHeader}>
        <Text style={styles.sectionTitle}>
          Incoming Ride Requests
        </Text>

        <Text style={styles.count}>
          {requests.length} Requests
        </Text>
      </View>

      {/* LOADING */}

      {loading ? (
        <ActivityIndicator
          size="large"
          color={theme.colors.primary}
          style={styles.loader}
        />

      ) : error ? (

        /* ERROR */

        <CustomCard>
          <Text style={styles.error}>{error}</Text>

          <CustomButton
            title="Try Again"
            onPress={() => fetchIncomingRequests(true)}
          />
        </CustomCard>

      ) : requests.length === 0 ? (

        /* EMPTY REQUESTS */

        <CustomCard>
          <Text style={styles.emptyTitle}>
            No Incoming Requests
          </Text>

          <Text style={styles.description}>
            New ride requests will appear here.
          </Text>
        </CustomCard>

      ) : (

        /* RIDE REQUEST CARDS */

        requests.map((ride) => (
          <CustomCard key={ride.id}>

            <Text style={styles.rideTitle}>
              Ride #{ride.id}
            </Text>

            <Text style={styles.detail}>
              Pickup: {ride.pickup_location}
            </Text>

            <Text style={styles.detail}>
              Drop: {ride.drop_location}
            </Text>

            <Text style={styles.detail}>
              Distance: {ride.distance} km
            </Text>

            <Text style={styles.fare}>
              Fare: ₹{ride.fare}
            </Text>

            <Text style={styles.pending}>
              Status: {ride.status}
            </Text>

            {processingRideId === ride.id ? (

              <ActivityIndicator
                size="large"
                color={theme.colors.primary}
                style={styles.loader}
              />

            ) : (

              <View style={styles.actionButtons}>

                <View style={styles.buttonWrapper}>
                  <CustomButton
                    title="Accept Ride"
                    backgroundColor={theme.colors.secondary}
                    onPress={() => handleAcceptRide(ride.id)}
                  />
                </View>

                <View style={styles.buttonWrapper}>
                  <CustomButton
                    title="Reject Ride"
                    backgroundColor={theme.colors.danger}
                    onPress={() => handleRejectRide(ride.id)}
                  />
                </View>

              </View>

            )}

          </CustomCard>
        ))
      )}

      {/* REFRESH */}

      <CustomButton
        title="Refresh Requests"
        onPress={handleRefresh}
        backgroundColor={theme.colors.primary}
      />

      {/* LOGOUT */}

      <CustomButton
        title="Logout"
        backgroundColor={theme.colors.danger}
        onPress={() => navigation.navigate('Login')}
      />

    </ScrollView>
  );
}


// =====================================
// STYLES
// =====================================

const styles = StyleSheet.create({

  scrollView: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },

  container: {
    padding: theme.spacing.large,
    paddingBottom: 40,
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
  },

  status: {
    fontSize: theme.fontSize.medium,
    color: theme.colors.secondary,
    fontWeight: 'bold',
  },

  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: theme.spacing.large,
    marginBottom: theme.spacing.medium,
  },

  sectionTitle: {
    fontSize: theme.fontSize.large,
    fontWeight: 'bold',
    color: theme.colors.black,
  },

  count: {
    fontSize: theme.fontSize.small,
    color: theme.colors.secondary,
    fontWeight: 'bold',
  },

  loader: {
    marginVertical: 30,
  },

  rideTitle: {
    fontSize: theme.fontSize.large,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: theme.spacing.medium,
  },

  detail: {
    fontSize: theme.fontSize.medium,
    color: theme.colors.black,
    marginBottom: theme.spacing.small,
  },

  fare: {
    fontSize: theme.fontSize.large,
    fontWeight: 'bold',
    color: theme.colors.secondary,
    marginTop: theme.spacing.small,
  },

  pending: {
    fontSize: theme.fontSize.medium,
    fontWeight: 'bold',
    color: theme.colors.gray,
    marginTop: theme.spacing.small,
  },

  actionButtons: {
    marginTop: theme.spacing.medium,
  },

  buttonWrapper: {
    marginBottom: theme.spacing.small,
  },

  emptyTitle: {
    fontSize: theme.fontSize.large,
    fontWeight: 'bold',
    color: theme.colors.black,
    marginBottom: theme.spacing.small,
  },

  error: {
    color: theme.colors.danger,
    fontSize: theme.fontSize.medium,
    marginBottom: theme.spacing.medium,
  },

});
