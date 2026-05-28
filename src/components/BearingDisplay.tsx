import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { theme } from '../constants/theme';
import { getCardinal } from '../utils/formatDMS';

interface BearingDisplayProps {
  heading: number; // 0-360
}

export function BearingDisplay({ heading }: BearingDisplayProps) {
  const cardinal = getCardinal(heading);
  const degrees = Math.round(heading);

  return (
    <Text style={styles.bearing}>
      {cardinal} {degrees}°
    </Text>
  );
}

const styles = StyleSheet.create({
  bearing: {
    fontFamily: theme.fonts.pixel,
    fontSize: 64,
    color: theme.colors.textPrimary,
    textAlign: 'center',
  },
});
