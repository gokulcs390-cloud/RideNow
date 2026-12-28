
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';

import CustomButton from '../components/CustomButton';
import CustomInput from '../components/CustomInput';
import CustomCard from '../components/CustomCard';
import theme from '../theme/theme';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const validateForm = () => {
    if (!email.trim()) {
      Alert.alert('Validation Error', 'Please enter your email');
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email.trim())) {
      Alert.alert('Validation Error', 'Please enter a valid email');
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

  const handleLogin = () => {
    if (!validateForm()) {
      return;
    }

    Alert.alert('Success', 'Login validation successful!');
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
            placeholder="Email address"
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
            title="Login as Customer"
            onPress={handleLogin}
          />

          <CustomButton
            title="Login as Driver"
            backgroundColor={theme.colors.secondary}
            onPress={handleLogin}
          />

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
