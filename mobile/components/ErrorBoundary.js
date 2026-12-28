
import React, { Component } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
} from 'react-native';

import theme from '../theme/theme';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      hasError: false,
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('RideNow App Error:', error);
    console.error('Error Details:', errorInfo);
  }

  handleRetry = () => {
    this.setState({
      hasError: false,
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <Text style={styles.title}>
            Something Went Wrong!
          </Text>

          <Text style={styles.message}>
            RideNow encountered an unexpected error.
            Please try again.
          </Text>

          <Pressable
            style={styles.button}
            onPress={this.handleRetry}
          >
            <Text style={styles.buttonText}>
              Try Again
            </Text>
          </Pressable>
        </View>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.large,
  },

  title: {
    fontSize: theme.fontSize.large,
    fontWeight: 'bold',
    color: theme.colors.danger,
    marginBottom: theme.spacing.medium,
  },

  message: {
    fontSize: theme.fontSize.medium,
    color: theme.colors.gray,
    textAlign: 'center',
    marginBottom: theme.spacing.large,
  },

  button: {
    backgroundColor: theme.colors.primary,
    paddingVertical: theme.spacing.medium,
    paddingHorizontal: theme.spacing.large,
    borderRadius: theme.borderRadius.medium,
  },

  buttonText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.medium,
    fontWeight: 'bold',
  },
});

export default ErrorBoundary;
