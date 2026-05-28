import { useState, useEffect, useRef } from 'react';
import { Magnetometer } from 'expo-sensors';

interface CompassData {
  heading: number; // 0-360, 0 = North
  isAvailable: boolean;
}

export function useCompass(): CompassData {
  const [heading, setHeading] = useState<number>(0);
  const [isAvailable, setIsAvailable] = useState<boolean>(true);
  const prevHeading = useRef<number>(0);

  useEffect(() => {
    let subscription: ReturnType<typeof Magnetometer.addListener> | null = null;
    let simInterval: ReturnType<typeof setInterval> | null = null;

    const startCompass = async () => {
      try {
        const available = await Magnetometer.isAvailableAsync();
        setIsAvailable(available);

        if (!available) {
          // Simulate for emulator/web testing
          let simAngle = 0;
          simInterval = setInterval(() => {
            simAngle = (simAngle + 0.5) % 360;
            setHeading(simAngle);
          }, 100);
          return;
        }

        // 10Hz update rate
        Magnetometer.setUpdateInterval(100);

        subscription = Magnetometer.addListener((data) => {
          const { x, y } = data;

          // atan2 gives angle in radians; convert to degrees
          // -90 offset because atan2 starts from East, we want North
          let angle = Math.atan2(y, x) * (180 / Math.PI);

          // Convert to 0-360 compass heading
          // atan2 gives (-180, 180), normalize:
          angle = (angle + 360) % 360;

          // Low-pass filter for smooth heading
          const alpha = 0.15;
          let diff = angle - prevHeading.current;

          // Handle wrap-around (-180 to 180 range for diff)
          if (diff > 180) diff -= 360;
          if (diff < -180) diff += 360;

          const smoothed = (prevHeading.current + alpha * diff + 360) % 360;
          prevHeading.current = smoothed;

          setHeading(Math.round(smoothed));
        });
      } catch (error) {
        console.warn('Magnetometer error:', error);
        setIsAvailable(false);
      }
    };

    startCompass();

    return () => {
      if (subscription) subscription.remove();
      if (simInterval) clearInterval(simInterval);
    };
  }, []);

  return { heading, isAvailable };
}
