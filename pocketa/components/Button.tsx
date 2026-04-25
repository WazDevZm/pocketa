import React, { useRef } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  Animated,
  ActivityIndicator,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, Radius, FontSize } from '../constants';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'apple' | 'google';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
  textStyle,
  fullWidth = true,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const getButtonStyle = (): ViewStyle => {
    switch (variant) {
      case 'primary':   return styles.primaryButton;
      case 'secondary': return styles.secondaryButton;
      case 'outline':   return styles.outlineButton;
      case 'ghost':     return styles.ghostButton;
      case 'apple':     return styles.appleButton;
      case 'google':    return styles.googleButton;
      default:          return styles.primaryButton;
    }
  };

  const getTextStyle = (): TextStyle => {
    switch (variant) {
      case 'primary':   return styles.primaryText;
      case 'secondary': return styles.secondaryText;
      case 'outline':   return styles.outlineText;
      case 'ghost':     return styles.ghostText;
      case 'apple':     return styles.appleText;
      case 'google':    return styles.googleText;
      default:          return styles.primaryText;
    }
  };

  // Built-in icons per variant
  const renderIcon = () => {
    if (variant === 'google') {
      return (
        <Ionicons
          name="logo-google"
          size={18}
          color="#4285F4"
          style={styles.iconLeft}
        />
      );
    }
    if (variant === 'apple') {
      return (
        <Ionicons
          name="logo-apple"
          size={18}
          color={Colors.white}
          style={styles.iconLeft}
        />
      );
    }
    return null;
  };

  return (
    <Animated.View
      style={{
        transform: [{ scale: scaleAnim }],
        width: fullWidth ? '100%' : undefined,
      }}
    >
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={1}
        style={[
          styles.base,
          getButtonStyle(),
          fullWidth && styles.fullWidth,
          (disabled || loading) && styles.disabled,
          style,
        ]}
      >
        {loading ? (
          <ActivityIndicator
            color={variant === 'primary' ? Colors.textOnPrimary : Colors.primary}
            size="small"
          />
        ) : (
          <View style={styles.content}>
            {renderIcon()}
            <Text style={[styles.baseText, getTextStyle(), textStyle]}>{label}</Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  base: {
    height: 54,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
  },
  fullWidth: {
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconLeft: {
    marginRight: 10,
  },
  disabled: {
    opacity: 0.5,
  },
  // Primary — neon green
  primaryButton: {
    backgroundColor: Colors.primary,
  },
  primaryText: {
    color: Colors.textOnPrimary,
    fontWeight: '700',
    fontSize: FontSize.md,
    letterSpacing: 0.2,
  },
  // Secondary
  secondaryButton: {
    backgroundColor: Colors.primaryLight,
  },
  secondaryText: {
    color: Colors.textOnPrimary,
    fontWeight: '600',
    fontSize: FontSize.md,
  },
  // Outline
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  outlineText: {
    color: Colors.primary,
    fontWeight: '600',
    fontSize: FontSize.md,
  },
  // Ghost
  ghostButton: {
    backgroundColor: 'transparent',
  },
  ghostText: {
    color: Colors.textSecondary,
    fontWeight: '500',
    fontSize: FontSize.md,
  },
  // Apple — black bg, green border
  appleButton: {
    backgroundColor: Colors.black,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderRadius: Radius.lg,
  },
  appleText: {
    color: Colors.white,
    fontWeight: '600',
    fontSize: FontSize.md,
  },
  // Google — white bg, subtle border
  googleButton: {
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.googleBorder,
    borderRadius: Radius.lg,
  },
  googleText: {
    color: Colors.textPrimary,
    fontWeight: '600',
    fontSize: FontSize.md,
  },
  baseText: {
    fontFamily: 'Inter_600SemiBold',
  },
});
