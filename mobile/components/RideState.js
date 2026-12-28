
import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import theme from '../theme/theme';

export default function RideState({
  loading = false,
  error = '',
  empty = false,
}) {
  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator
          size="large"
          color={theme.colors.primary}
        />
        <Text style={styles.message}>Loading rides...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>Something went wrong!</Text>
        <Text style={styles.message}>{error}</Text>
      </View>
    );
  }

  if (empty) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>No rides available</Text>
        <Text style={styles.message}>
          Your ride list is currently empty.
        </Text>
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.large,
  },
  message: {
    color: theme.colors.gray,
    fontSize: theme.fontSize.medium,
    marginTop: theme.spacing.small,
    textAlign: 'center',
  },
  error: {
    color: theme.colors.danger,
    fontSize: theme.fontSize.large,
    fontWeight: 'bold',
  },
  empty: {
    color: theme.colors.black,
    fontSize: theme.fontSize.large,
    fontWeight: 'bold',
  },
});
