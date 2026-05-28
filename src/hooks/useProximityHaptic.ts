import { useRef, useEffect } from 'react';
import * as Haptics from 'expo-haptics';
import { haversine } from '../utils/haversine';
import { Coordinates, Store } from '../context/StoreContext';

/**
 * Fires a heavy haptic pulse ONCE when user enters 100m radius of targeted store.
 * Does not repeat until user leaves and re-enters range.
 */
export function useProximityHaptic(
  userLocation: Coordinates | null,
  targetStore: Store | null
) {
  const wasInRange = useRef(false);

  useEffect(() => {
    if (!userLocation || !targetStore) {
      wasInRange.current = false;
      return;
    }

    const distance = haversine(
      userLocation.latitude, userLocation.longitude,
      targetStore.latitude, targetStore.longitude
    );

    const isInRange = distance <= 100;

    if (isInRange && !wasInRange.current) {
      // Entered 100m range — fire haptic
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      wasInRange.current = true;
    } else if (!isInRange && wasInRange.current) {
      // Left range — reset so it can fire again on re-entry
      wasInRange.current = false;
    }
  }, [userLocation, targetStore]);
}
