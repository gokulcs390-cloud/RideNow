
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

import CustomButton from '../components/CustomButton';
import CustomCard from '../components/CustomCard';
import RideState from '../components/RideState';
import theme from '../theme/theme';

export default function CustomerHomeScreen({ navigation }) {
  const [rides, setRides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadRides = async () => {
      try {
        setLoading(true);
        setError('');

        // Simulate API loading for 2 seconds.
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Demo: no rides available.
        setRides([]);
      } catch (err) {
        setError('Unable to load rides. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    loadRides();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>RideNow</Text>

      <Text style={styles.heading}>Customer Dashboard</Text>

      <CustomCard>
        <Text style={styles.title}>Welcome!</Text>
        <Text style={styles.description}>
          Book your ride quickly and safely.
        </Text>
      </CustomCard>

      <CustomCard>
        <Text style={styles.title}>My Rides</Text>

        <RideState
          loading={loading}
          error={error}
          empty={!loading && !error && rides.length === 0}
        />

        {!loading && !error && rides.length > 0 && (
          <Text style={styles.description}>
            You have {rides.length} rides.
          </Text>
        )}
      </CustomCard>

      <CustomButton
        title="Logout"
        backgroundColor={theme.colors.danger}
        onPress={() => navigation.navigate('Login')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    padding: theme.spacing.large,
    justifyContent: 'center',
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
});
