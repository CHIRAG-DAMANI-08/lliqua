import React from 'react';
import Svg, { Polygon } from 'react-native-svg';
import { View, StyleSheet } from 'react-native';

interface NeedlePointerProps {
  size?: number;
}

export function NeedlePointer({ size = 28 }: NeedlePointerProps) {
  const w = size;
  const h = size * 0.7;
  return (
    <View style={styles.container}>
      <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
        <Polygon
          points={`${w / 2},0 ${w / 2 - w * 0.35},${h} ${w / 2 + w * 0.35},${h}`}
          fill="#FFFFFF"
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: -6,
    zIndex: 10,
  },
});
