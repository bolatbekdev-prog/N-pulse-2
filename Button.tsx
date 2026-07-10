import { TouchableOpacity, Text, StyleSheet, TouchableOpacityProps, TextStyle } from 'react-native';

interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary';
  textStyle?: TextStyle;
}

export default function Button({ title, variant = 'primary', style, textStyle, ...props }: ButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.button, variant === 'primary' ? styles.primary : styles.secondary, style]}
      {...props}
    >
      <Text style={[styles.text, variant === 'primary' ? styles.primaryText : styles.secondaryText, textStyle]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  primary: {
    backgroundColor: '#c8923f',
  },
  secondary: {
    backgroundColor: '#27272a',
    borderWidth: 1,
    borderColor: '#c8923f',
  },
  text: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  primaryText: {
    color: '#000000',
  },
  secondaryText: {
    color: '#c8923f',
  },
});
