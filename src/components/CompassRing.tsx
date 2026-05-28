import React from 'react';
import Svg, { Circle, Line, Text as SvgText, Polygon } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';
import { View, StyleSheet } from 'react-native';
import { useEffect } from 'react';
import { theme } from '../constants/theme';

interface CompassRingProps {
  rotation: number;
  size?: number;
}

export function CompassRing({ rotation, size = 280 }: CompassRingProps) {
  const center = size / 2;
  const outerRadius = center - 8;
  const tickOuterRadius = outerRadius - 2;

  // Use shared value for smooth animated rotation
  const animatedRotation = useSharedValue(0);

  useEffect(() => {
    // Normalize rotation to prevent spinning the wrong way around
    let targetRotation = -rotation;

    // Calculate shortest path
    const current = animatedRotation.value % 360;
    let diff = targetRotation - current;

    // Normalize diff to -180..180
    while (diff > 180) diff -= 360;
    while (diff < -180) diff += 360;

    animatedRotation.value = withTiming(animatedRotation.value + diff, {
      duration: 300,
      easing: Easing.out(Easing.quad),
    });
  }, [rotation]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotateZ: `${animatedRotation.value}deg` }],
  }));

  const cardinals = [
    { label: 'N', angle: 0 },
    { label: 'E', angle: 90 },
    { label: 'S', angle: 180 },
    { label: 'W', angle: 270 },
  ];

  // Generate tick marks every 5 degrees
  const ticks = [];
  for (let i = 0; i < 360; i += 5) {
    const isCardinal = i % 90 === 0;
    const isMajor = i % 30 === 0;
    const tickLen = isCardinal ? 20 : isMajor ? 14 : 7;
    const tickColor = isCardinal ? '#FFFFFF' : isMajor ? '#AAAAAA' : '#555555';
    const tickWidth = isCardinal ? 2.5 : isMajor ? 1.5 : 1;

    const rad = (i - 90) * (Math.PI / 180);
    const x1 = center + tickOuterRadius * Math.cos(rad);
    const y1 = center + tickOuterRadius * Math.sin(rad);
    const x2 = center + (tickOuterRadius - tickLen) * Math.cos(rad);
    const y2 = center + (tickOuterRadius - tickLen) * Math.sin(rad);

    ticks.push(
      <Line
        key={`tick-${i}`}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={tickColor}
        strokeWidth={tickWidth}
        strokeLinecap="round"
      />
    );
  }

  // Cardinal labels positioned inside the ring
  const labelRadius = outerRadius - 38;
  const cardinalLabels = cardinals.map(({ label, angle }) => {
    const rad = (angle - 90) * (Math.PI / 180);
    const x = center + labelRadius * Math.cos(rad);
    const y = center + labelRadius * Math.sin(rad);

    return (
      <SvgText
        key={`cardinal-${label}`}
        x={x}
        y={y + 7}
        fill="#FFFFFF"
        fontSize={22}
        fontWeight="bold"
        textAnchor="middle"
      >
        {label}
      </SvgText>
    );
  });

  // Red triangle indicator on the ring at 0° (North) — this shows where North is
  const indicatorAngle = 0; // North
  const indicatorRad = (indicatorAngle - 90) * (Math.PI / 180);
  const indicatorDist = outerRadius - 22;
  const indicatorX = center + indicatorDist * Math.cos(indicatorRad);
  const indicatorY = center + indicatorDist * Math.sin(indicatorRad);
  const triSize = 8;

  return (
    <Animated.View style={[styles.container, { width: size, height: size }, animatedStyle]}>
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {/* Outer ring */}
        <Circle
          cx={center}
          cy={center}
          r={outerRadius}
          stroke="#888888"
          strokeWidth={2}
          fill="none"
        />

        {/* Inner ring */}
        <Circle
          cx={center}
          cy={center}
          r={outerRadius - 26}
          stroke="#333333"
          strokeWidth={1}
          fill="none"
        />

        {/* Tick marks */}
        {ticks}

        {/* Cardinal labels */}
        {cardinalLabels}

        {/* Red triangle at North on the ring */}
        <Polygon
          points={`${indicatorX},${indicatorY - triSize} ${indicatorX - triSize + 2},${indicatorY + triSize - 2} ${indicatorX + triSize - 2},${indicatorY + triSize - 2}`}
          fill={theme.colors.needleRed}
        />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
