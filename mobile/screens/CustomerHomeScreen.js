
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import CustomButton from '../components/CustomButton';
import CustomCard from '../components/CustomCard';
import theme from '../theme/theme';

export default function CustomerHomeScreen({ navigation }) {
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
        <Text style={styles.title}>Available Vehicles</Text>

        <Text style={styles.vehicle}>🏍️ Bike</Text>
        <Text style={styles.vehicle}>🛺 Auto</Text>
        <Text style={styles.vehicle}>🚗 Car</Text>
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
  vehicle: {
    fontSize: theme.fontSize.medium,
    paddingVertical: theme.spacing.small,
  },
});
