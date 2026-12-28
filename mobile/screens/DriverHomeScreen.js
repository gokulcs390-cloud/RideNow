
import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
} from 'react-native';

export default function DriverHomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.logo}>RideNow</Text>

      <Text style={styles.title}>Driver Dashboard</Text>
      <Text style={styles.subtitle}>
        Welcome Driver! Ready for your next ride?
      </Text>

      <View style={styles.card}>
        <Text style={styles.emoji}>🚕</Text>
        <Text style={styles.cardTitle}>Available Rides</Text>
        <Text style={styles.description}>
          Check and accept nearby ride requests.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.emoji}>📍</Text>
        <Text style={styles.cardTitle}>My Trips</Text>
        <Text style={styles.description}>
          View your assigned and completed trips.
        </Text>
      </View>

      <Pressable
        style={styles.button}
        onPress={() => navigation.navigate('Login')}
      >
        <Text style={styles.buttonText}>Logout</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    justifyContent: 'center',
    padding: 22,
  },
  logo: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2563EB',
    textAlign: 'center',
    marginBottom: 25,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    color: '#777777',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 25,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 22,
    borderRadius: 14,
    marginBottom: 15,
    alignItems: 'center',
    elevation: 3,
  },
  emoji: {
    fontSize: 35,
  },
  cardTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    marginTop: 10,
    color: '#16A34A',
  },
  description: {
    color: '#777777',
    marginTop: 8,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#DC2626',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 15,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
