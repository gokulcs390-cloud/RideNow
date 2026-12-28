
import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  Image,
  ScrollView,
} from 'react-native';

export default function App() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Image
          source={require('./assets/icon.png')}
          style={styles.logo}
          resizeMode="contain"
        />

        <View>
          <Text style={styles.title}>RideNow</Text>
          <Text style={styles.subtitle}>
            Your ride, your choice!
          </Text>
        </View>
      </View>

      <Text style={styles.heading}>
        Choose Your Ride
      </Text>

      <View style={styles.card}>
        <Text style={styles.vehicle}>🏍️ Bike</Text>
        <Text style={styles.description}>
          Quick and affordable rides
        </Text>
        <Text style={styles.fare}>Starting ₹50</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.vehicle}>🛺 Auto</Text>
        <Text style={styles.description}>
          Comfortable city travel
        </Text>
        <Text style={styles.fare}>Starting ₹100</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.vehicle}>🚗 Car</Text>
        <Text style={styles.description}>
          Safe and comfortable journey
        </Text>
        <Text style={styles.fare}>Starting ₹200</Text>
      </View>

      <StatusBar style="dark" />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 45,
    marginBottom: 30,
  },
  logo: {
    width: 65,
    height: 65,
    marginRight: 15,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2563EB',
  },
  subtitle: {
    fontSize: 14,
    color: '#555555',
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#222222',
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 3,
  },
  vehicle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2563EB',
  },
  description: {
    fontSize: 14,
    color: '#666666',
    marginTop: 8,
  },
  fare: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#16A34A',
    marginTop: 12,
  },
});
