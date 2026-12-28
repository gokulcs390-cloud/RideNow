
import React from 'react';
import {
  TextInput,
  StyleSheet,
} from 'react-native';

import theme from '../theme/theme';

export default function CustomInput({
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
}) {
  return (
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      value={value}
      onChangeText={onChangeText}
      secureTextEntry={secureTextEntry}
      keyboardType={keyboardType}
      autoCapitalize={autoCapitalize}
      placeholderTextColor={theme.colors.gray}
    />
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: theme.colors.white,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.medium,
    borderRadius: theme.borderRadius.medium,
    fontSize: theme.fontSize.medium,
    marginVertical: theme.spacing.small,
  },
});
