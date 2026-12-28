
import React from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
} from 'react-native';

import theme from '../theme/theme';

export default function CustomButton({
  title,
  onPress,
  backgroundColor = theme.colors.primary,
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        { backgroundColor },
        pressed && styles.pressed,
      ]}
      onPress={onPress}
    >
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    padding: theme.spacing.medium,
    borderRadius: theme.borderRadius.medium,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: theme.spacing.small,
  },
  pressed: {
    opacity: 0.7,
  },
  buttonText: {
    color: theme.colors.white,
    fontSize: theme.fontSize.medium,
    fontWeight: 'bold',
  },
});
