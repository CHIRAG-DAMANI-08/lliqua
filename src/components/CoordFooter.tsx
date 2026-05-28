import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { theme } from '../constants/theme';
import { formatDMS } from '../utils/formatDMS';

interface CoordFooterProps {
  latitude: number;
  longitude: number;
}

export function CoordFooter({ latitude, longitude }: CoordFooterProps) {
  const dms = formatDMS(latitude, longitude);

  return (
    <Text style={styles.coords}>{dms.full}</Text>
  );
}

const styles = StyleSheet.create({
  coords: {
    fontFamily: theme.fonts.pixel,
    fontSize: 13,
    color: '#666666',
    textAlign: 'center',
  },
});
