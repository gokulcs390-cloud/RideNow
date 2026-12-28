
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

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const validateForm = () => {
    if (!name.trim()) {
      Alert.alert('Validation Error', 'Please enter your name');
      return false;
    }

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

  const handleRegister = () => {
    if (!validateForm()) {
      return;
    }

    Alert.alert('Success', 'Registration validation successful!', [
      {
        text: 'OK',
        onPress: () => navigation.navigate('Login'),
      },
    ]);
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
  loginText: {
    color: theme.colors.primary,
    textAlign: 'center',
    marginTop: theme.spacing.medium,
    fontWeight: 'bold',
  },
});
