import { useState, useEffect, useRef, useCallback } from 'react';
import * as Location from 'expo-location';
import { Linking, AppState } from 'react-native';
import { Coordinates } from '../context/StoreContext';

interface LocationState {
  coords: Coordinates | null;
  error: string | null;
  permissionDenied: boolean;
  isLoading: boolean;
  requestPermission: () => Promise<void>;
}

export function useLocation(): LocationState {
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const watchRef = useRef<Location.LocationSubscription | null>(null);
  const hasStarted = useRef(false);

  const startTracking = useCallback(async () => {
    try {
      // Try cached position first — unblocks store fetch INSTANTLY
      // while high-accuracy GPS locks in parallel
      const lastKnown = await Location.getLastKnownPositionAsync();
      if (lastKnown) {
        setCoords({
          latitude: lastKnown.coords.latitude,
          longitude: lastKnown.coords.longitude,
        });
        setIsLoading(false);
        console.log('GPS: cached position ready (instant)');
      }

      // Get fresh HIGH ACCURACY position (runs in parallel with store fetch)
      const fresh = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      setCoords({
        latitude: fresh.coords.latitude,
        longitude: fresh.coords.longitude,
      });
      setIsLoading(false);
      setPermissionDenied(false);
      console.log('GPS: high-accuracy fix ready');

      // Watch for continuous updates
      watchRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 5000,
          distanceInterval: 5,
        },
        (location) => {
          setCoords({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          });
        }
      );
    } catch (err) {
      console.error('Location tracking error:', err);
      setError('Location unavailable');
      setIsLoading(false);
    }
  }, []);

  const requestPermission = useCallback(async () => {
    try {
      const { status: existingStatus } = await Location.getForegroundPermissionsAsync();
      if (existingStatus === 'granted') {
        await startTracking();
        return;
      }
      const { status, canAskAgain } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        setPermissionDenied(false);
        await startTracking();
      } else if (!canAskAgain) {
        Linking.openSettings();
      } else {
        setPermissionDenied(true);
        setIsLoading(false);
      }
    } catch (err) {
      setPermissionDenied(true);
      setIsLoading(false);
    }
  }, [startTracking]);

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;

    const init = async () => {
      try {
        const { status } = await Location.getForegroundPermissionsAsync();
        if (status === 'granted') {
          await startTracking();
        } else {
          const result = await Location.requestForegroundPermissionsAsync();
          if (result.status === 'granted') {
            await startTracking();
          } else {
            setPermissionDenied(true);
            setIsLoading(false);
          }
        }
      } catch {
        setPermissionDenied(true);
        setIsLoading(false);
      }
    };

    init();
    return () => { if (watchRef.current) watchRef.current.remove(); };
  }, [startTracking]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', async (state) => {
      if (state === 'active' && permissionDenied) {
        const { status } = await Location.getForegroundPermissionsAsync();
        if (status === 'granted') {
          setPermissionDenied(false);
          await startTracking();
        }
      }
    });
    return () => sub.remove();
  }, [permissionDenied, startTracking]);

  return { coords, error, permissionDenied, isLoading, requestPermission };
}
