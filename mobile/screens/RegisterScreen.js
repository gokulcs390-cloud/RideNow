
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
} from 'react-native';

import CustomButton from '../components/CustomButton';
import CustomInput from '../components/CustomInput';
import CustomCard from '../components/CustomCard';
import theme from '../theme/theme';

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    Alert.alert('Success', 'Registration UI completed!', [
      {
        text: 'OK',
        onPress: () => navigation.navigate('Login'),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>RideNow</Text>

      <CustomCard>
        <Text style={styles.title}>Create Account</Text>

        <Text style={styles.subtitle}>
          Register to start your journey
        </Text>

        <CustomInput
          placeholder="Full Name"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />

        <CustomInput
          placeholder="Email Address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
        />

        <CustomInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <CustomButton
          title="Register"
          onPress={handleRegister}
        />

        <Text
          style={styles.loginText}
          onPress={() => navigation.navigate('Login')}
        >
          Already have an account? Login
        </Text>
      </CustomCard>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    padding: theme.spacing.large,
  },
  logo: {
    fontSize: theme.fontSize.title,
    fontWeight: 'bold',
    color: theme.colors.primary,
    textAlign: 'center',
    marginBottom: theme.spacing.large,
  },
  title: {
    fontSize: theme.fontSize.heading,
    fontWeight: 'bold',
    textAlign: 'center',
    color: theme.colors.black,
  },
  subtitle: {
    color: theme.colors.gray,
    textAlign: 'center',
    marginTop: theme.spacing.small,
    marginBottom: theme.spacing.medium,
  },
  loginText: {
    color: theme.colors.primary,
    textAlign: 'center',
    marginTop: theme.spacing.medium,
    fontWeight: 'bold',
  },
});
