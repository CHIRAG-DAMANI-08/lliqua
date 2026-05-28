import React, { useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Linking,
  Platform,
  PanResponder,
} from 'react-native';
import { Link } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useStore } from '../src/context/StoreContext';
import { useCompass } from '../src/hooks/useCompass';
import { useLocation } from '../src/hooks/useLocation';
import { useProximityHaptic } from '../src/hooks/useProximityHaptic';
import { calculateBearing } from '../src/utils/bearing';
import { formatDistance } from '../src/utils/haversine';
import { getCardinal } from '../src/utils/formatDMS';
import { theme } from '../src/constants/theme';
import { CompassRing } from '../src/components/CompassRing';
import { NeedlePointer } from '../src/components/NeedlePointer';
import { CoordFooter } from '../src/components/CoordFooter';

export default function CompassScreen() {
  const insets = useSafeAreaInsets();
  const {
    stores,
    selectedStore,
    selectedStoreId,
    setSelectedStoreId,
    userLocation,
    setUserLocation,
    isLocating,
    refreshStores,
    hasFetched,
  } = useStore();

  const { heading } = useCompass();
  const location = useLocation();

  useProximityHaptic(userLocation, selectedStore);

  // Sync GPS + fetch stores on first GPS lock (single effect to avoid double-fetch)
  const fetchInitiated = useRef(false);
  useEffect(() => {
    if (location.coords) {
      if (!userLocation) {
        setUserLocation(location.coords);
      }
      if (!fetchInitiated.current && !hasFetched && !isLocating) {
        fetchInitiated.current = true;
        refreshStores(location.coords);
      }
    }
  }, [location.coords, userLocation, hasFetched, isLocating, setUserLocation, refreshStores]);

  // Swipe left/right to cycle stores
  const swipeThreshold = 50;
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 20 && Math.abs(gestureState.dy) < 40;
      },
      onPanResponderRelease: (_, gestureState) => {
        if (stores.length < 2) return;
        const currentIndex = stores.findIndex(s => s.id === selectedStoreId);
        if (currentIndex === -1) return;

        if (gestureState.dx < -swipeThreshold) {
          // Swipe left → next store
          const nextIndex = (currentIndex + 1) % stores.length;
          setSelectedStoreId(stores[nextIndex].id);
        } else if (gestureState.dx > swipeThreshold) {
          // Swipe right → previous store
          const prevIndex = (currentIndex - 1 + stores.length) % stores.length;
          setSelectedStoreId(stores[prevIndex].id);
        }
      },
    })
  ).current;

  // Bearing & distance calculations
  const bearingToStore =
    userLocation && selectedStore
      ? calculateBearing(
          userLocation.latitude, userLocation.longitude,
          selectedStore.latitude, selectedStore.longitude
        )
      : 0;

  const compassRotation = bearingToStore - heading;

  // Use pre-computed road distance from OSRM
  const distanceMeters = selectedStore ? selectedStore.distance : 0;

  const distanceDisplay = selectedStore ? formatDistance(distanceMeters) : '?? KM';
  const bearingCardinal = getCardinal(bearingToStore);
  const bearingDegrees = Math.round(bearingToStore);

  // Long press
  const handleLongPress = () => {
    const coords = location.coords || userLocation;
    if (coords) refreshStores(coords);
  };

  // Open in maps (for stores > 4km)
  const openInMaps = () => {
    if (!selectedStore) return;
    const { latitude, longitude, name } = selectedStore;
    const label = encodeURIComponent(name);
    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${latitude},${longitude}`,
      android: `geo:${latitude},${longitude}?q=${latitude},${longitude}(${label})`,
      default: `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`,
    });
    if (url) Linking.openURL(url);
  };

  // Request permission handler — uses hook which triggers native dialog
  const handleGrantAccess = () => {
    location.requestPermission();
  };

  // ─── PERMISSION DENIED SCREEN ───
  if (location.permissionDenied) {
    return (
      <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <View style={styles.permissionDenied}>
          <Text style={styles.permissionTitle}>NEED{'\n'}LOCATION</Text>
          <Text style={styles.permissionSub}>TO FIND LIQUOR</Text>
          <Pressable style={styles.grantButton} onPress={handleGrantAccess}>
            <Text style={styles.grantButtonText}>[ GRANT ACCESS ]</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // ─── MAIN COMPASS SCREEN ───
  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <Pressable
        style={styles.pressable}
        onLongPress={handleLongPress}
        delayLongPress={500}
        {...panResponder.panHandlers}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.appTitle}>LIQUA STO FINDER</Text>
          <Link href="/stores" asChild>
            <Pressable>
              <Text style={styles.listButton}>[ LIST ]</Text>
            </Pressable>
          </Link>
        </View>

        <View style={styles.mainContent}>
          {isLocating || location.isLoading ? (
            <View style={styles.centerContainer}>
              <Text style={styles.locatingText}>LOCATING...</Text>
            </View>
          ) : selectedStore ? (
            <>
              {/* Store name with swipe arrows */}
              <View style={styles.storeHeader}>
                <Pressable
                  onPress={() => {
                    if (stores.length < 2) return;
                    const idx = stores.findIndex(s => s.id === selectedStoreId);
                    const prev = (idx - 1 + stores.length) % stores.length;
                    setSelectedStoreId(stores[prev].id);
                  }}
                >
                  <Text style={styles.arrow}>◄</Text>
                </Pressable>
                <Text style={styles.storeName} numberOfLines={1}>
                  {selectedStore.name}
                </Text>
                <Pressable
                  onPress={() => {
                    if (stores.length < 2) return;
                    const idx = stores.findIndex(s => s.id === selectedStoreId);
                    const next = (idx + 1) % stores.length;
                    setSelectedStoreId(stores[next].id);
                  }}
                >
                  <Text style={styles.arrow}>►</Text>
                </Pressable>
              </View>

              {/* Hours pill */}
              <View style={styles.hoursRow}>
                <View style={styles.hoursPill}>
                  <Text style={styles.hoursPillText}>
                    {selectedStore.openStatus ? 'OPEN' : 'HOURS ?'}
                  </Text>
                </View>
                <Text style={styles.hoursText}>{selectedStore.hoursDisplay.toUpperCase()}</Text>
              </View>

              {/* Bearing readout */}
              <Text style={styles.bearingText}>
                {bearingCardinal} {bearingDegrees}°
              </Text>

              {/* Fixed needle */}
              <NeedlePointer size={28} />

              {/* Rotating compass ring */}
              <CompassRing rotation={compassRotation} size={260} />

              {/* Distance */}
              <View style={styles.distanceContainer}>
                <Text style={styles.distanceText}>{distanceDisplay.toUpperCase()}</Text>
                <Text style={styles.distanceSub}>FROM YOU</Text>
              </View>

              {/* Open in Maps button for > 4km */}
              {distanceMeters > 4000 && (
                <Pressable style={styles.mapsButton} onPress={openInMaps}>
                  <Text style={styles.mapsButtonText}>[ OPEN IN MAPS ]</Text>
                </Pressable>
              )}
            </>
          ) : hasFetched ? (
            <View style={styles.centerContainer}>
              <Text style={styles.noStoreText}>DESERT. NO LUCK.</Text>
              <Text style={styles.noStoreDistance}>?? km</Text>
              <Text style={styles.hintText}>LONG PRESS TO RETRY</Text>
            </View>
          ) : null}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          {userLocation ? (
            <CoordFooter latitude={userLocation.latitude} longitude={userLocation.longitude} />
          ) : (
            <Text style={styles.coordsPlaceholder}>NL --°--'--"  EL --°--'--"</Text>
          )}
          <Text style={styles.hintText}>LONG PRESS TO REFRESH</Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bg,
  },
  pressable: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    height: 44,
  },
  appTitle: {
    fontFamily: theme.fonts.pixel,
    fontSize: 16,
    color: theme.colors.textMuted,
  },
  listButton: {
    fontFamily: theme.fonts.pixel,
    fontSize: 16,
    color: theme.colors.textPrimary,
  },
  mainContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-evenly',
    paddingHorizontal: 20,
  },
  storeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    gap: 12,
  },
  arrow: {
    fontFamily: theme.fonts.pixel,
    fontSize: 24,
    color: theme.colors.textPrimary,
    paddingHorizontal: 8,
  },
  storeName: {
    fontFamily: theme.fonts.pixel,
    fontSize: 26,
    color: theme.colors.textPrimary,
    textAlign: 'center',
    textTransform: 'uppercase',
    flexShrink: 1,
  },
  hoursRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  hoursPill: {
    borderWidth: 1,
    borderColor: theme.colors.textDim,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  hoursPillText: {
    fontFamily: theme.fonts.pixel,
    fontSize: 12,
    color: theme.colors.textPrimary,
  },
  hoursText: {
    fontFamily: theme.fonts.pixel,
    fontSize: 12,
    color: theme.colors.textDim,
  },
  bearingText: {
    fontFamily: theme.fonts.pixel,
    fontSize: 56,
    color: theme.colors.textPrimary,
    textAlign: 'center',
  },
  distanceContainer: {
    alignItems: 'center',
  },
  distanceText: {
    fontFamily: theme.fonts.pixel,
    fontSize: 72,
    color: theme.colors.textPrimary,
    lineHeight: 76,
  },
  distanceSub: {
    fontFamily: theme.fonts.pixel,
    fontSize: 14,
    color: theme.colors.textDim,
    marginTop: 2,
  },
  mapsButton: {
    borderWidth: 1,
    borderColor: theme.colors.needleRed,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginTop: 4,
  },
  mapsButtonText: {
    fontFamily: theme.fonts.pixel,
    fontSize: 14,
    color: theme.colors.needleRed,
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 8,
    gap: 4,
  },
  coordsPlaceholder: {
    fontFamily: theme.fonts.pixel,
    fontSize: 13,
    color: '#666666',
  },
  hintText: {
    fontFamily: theme.fonts.pixel,
    fontSize: 11,
    color: theme.colors.textDim,
    letterSpacing: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  locatingText: {
    fontFamily: theme.fonts.pixel,
    fontSize: 28,
    color: theme.colors.needleRed,
  },
  noStoreText: {
    fontFamily: theme.fonts.pixel,
    fontSize: 28,
    color: theme.colors.textPrimary,
  },
  noStoreDistance: {
    fontFamily: theme.fonts.pixel,
    fontSize: 72,
    color: theme.colors.textDim,
    marginTop: 10,
  },
  // ─── Permission Denied Screen ───
  permissionDenied: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-start',
    paddingHorizontal: 40,
  },
  permissionTitle: {
    fontFamily: theme.fonts.pixel,
    fontSize: 52,
    color: theme.colors.textPrimary,
    fontWeight: 'bold',
    lineHeight: 56,
  },
  permissionSub: {
    fontFamily: theme.fonts.pixel,
    fontSize: 18,
    color: theme.colors.textDim,
    marginTop: 8,
  },
  grantButton: {
    borderWidth: 1,
    borderColor: theme.colors.needleRed,
    paddingHorizontal: 24,
    paddingVertical: 12,
    marginTop: 30,
  },
  grantButtonText: {
    fontFamily: theme.fonts.pixel,
    fontSize: 18,
    color: theme.colors.textPrimary,
  },
});
