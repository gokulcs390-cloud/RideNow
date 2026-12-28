
import React from 'react';
import {
  View,
  StyleSheet,
} from 'react-native';

import theme from '../theme/theme';

export default function CustomCard({ children }) {
  return (
    <View style={styles.card}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.white,
    padding: theme.spacing.large,
    borderRadius: theme.borderRadius.large,
    marginVertical: theme.spacing.small,
    elevation: 3,
  },
});
