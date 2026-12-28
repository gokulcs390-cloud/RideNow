
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

import CustomButton from '../components/CustomButton';
import CustomCard from '../components/CustomCard';
import theme from '../theme/theme';

export default function DriverHomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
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
  status: {
    fontSize: theme.fontSize.medium,
    color: theme.colors.secondary,
    fontWeight: 'bold',
  },
});
