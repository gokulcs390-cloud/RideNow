
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

import CustomButton from '../components/CustomButton';
import CustomInput from '../components/CustomInput';
import CustomCard from '../components/CustomCard';
import theme from '../theme/theme';
import { saveTokens } from '../services/tokenStorage';

const API_URL = 'http://10.77.194.157:8000';

export default function LoginScreen({ navigation }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const validateForm = () => {
    if (!username.trim()) {
      Alert.alert('Validation Error', 'Please enter your username');
      return false;
    }

    if (!password.trim()) {
      Alert.alert('Validation Error', 'Please enter your password');
      return false;
    }

    if (password.length < 6) {
      Alert.alert(
        'Validation Error',
        'Password must contain at least 6 characters'
      );
      return false;
    }

    return true;
  };

  const handleLogin = async (role) => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/accounts/login/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            username: username.trim(),
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || 'Invalid username or password'
        );
      }

      if (!data.access || !data.refresh) {
        throw new Error('Authentication tokens not received');
      }

      const saved = await saveTokens(
        data.access,
        data.refresh
      );

      if (!saved) {
        throw new Error('Unable to securely save login tokens');
      }

      Alert.alert('Success', 'Login successful!');

      navigation.reset({
        index: 0,
        routes: [
          {
            name: role === 'customer'
              ? 'CustomerHome'
              : 'DriverHome',
          },
        ],
      });

    } catch (error) {
      Alert.alert(
        'Login Failed',
        error.message || 'Unable to connect to server'
      );
    } finally {
      setLoading(false);
    }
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

        <CustomCard>
          <Text style={styles.title}>Welcome Back!</Text>

          <Text style={styles.subtitle}>
            Login to continue your journey
          </Text>

          <CustomInput
            placeholder="Username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />

          <CustomInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          {loading ? (
            <ActivityIndicator
              size="large"
              color={theme.colors.primary}
            />
          ) : (
            <>
              <CustomButton
                title="Login as Customer"
                onPress={() => handleLogin('customer')}
              />

              <CustomButton
                title="Login as Driver"
                backgroundColor={theme.colors.secondary}
                onPress={() => handleLogin('driver')}
              />
            </>
          )}

          <Text
            style={styles.registerText}
            onPress={() => navigation.navigate('Register')}
          >
            Don't have an account? Register
          </Text>
        </CustomCard>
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
    flexGrow: 1,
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
  registerText: {
    color: theme.colors.primary,
    textAlign: 'center',
    marginTop: theme.spacing.medium,
    fontWeight: 'bold',
  },
});
