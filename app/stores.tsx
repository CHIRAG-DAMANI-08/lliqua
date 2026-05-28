import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  Linking,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '../src/context/StoreContext';
import { formatDistance } from '../src/utils/haversine';
import { theme } from '../src/constants/theme';

export default function StoresListScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { stores, selectedStoreId, setSelectedStoreId, userLocation } = useStore();

  const handleAimStore = (id: string) => {
    setSelectedStoreId(id);
    router.replace('/');
  };

  const openInMaps = (lat: number, lng: number, name: string) => {
    const label = encodeURIComponent(name);
    const url = Platform.select({
      ios: `maps:0,0?q=${label}@${lat},${lng}`,
      android: `geo:${lat},${lng}?q=${lat},${lng}(${label})`,
      default: `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`,
    });
    if (url) Linking.openURL(url);
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const rounded = Math.round(rating);
    for (let i = 1; i <= 5; i++) {
      stars.push(i <= rounded ? '★' : '☆');
    }
    return stars.join('');
  };

  // Stores already have OSRM road distances — just sort closest first
  const sortedStores = [...stores].sort((a, b) => a.distance - b.distance);

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>←  NEARBY STORES</Text>
        </Pressable>
      </View>

      {sortedStores.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>NO STORES FOUND</Text>
          <Text style={styles.emptySub}>LONG PRESS COMPASS TO RETRY</Text>
        </View>
      ) : (
        <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.listContent}>
          {sortedStores.map(store => {
            const isTargeted = store.id === selectedStoreId;
            const isOpen = store.openStatus;

            return (
              <View
                key={store.id}
                style={[
                  styles.card,
                  !isOpen && styles.cardClosed,
                  isTargeted && styles.cardTargeted,
                ]}
              >
                <Text style={styles.storeName}>{store.name}</Text>

                <View style={styles.ratingRow}>
                  <Text style={styles.stars}>{renderStars(store.rating)}</Text>
                  <Text style={styles.ratingText}>
                    {store.rating.toFixed(1)}  ·  {store.reviewCount} ratings
                  </Text>
                </View>

                <View style={styles.metaRow}>
                  <Text style={styles.distanceText}>
                    {formatDistance(store.distance)} away
                  </Text>
                  <View
                    style={[
                      styles.statusPill,
                      {
                        backgroundColor: isOpen
                          ? theme.colors.openGreen
                          : theme.colors.needleRed,
                      },
                    ]}
                  >
                    <Text style={styles.statusPillText}>
                      {isOpen ? 'OPEN' : 'CLOSED'}
                    </Text>
                  </View>
                </View>

                <Text style={styles.hoursText}>{store.hoursDisplay}</Text>
                <Text style={styles.addressText}>{store.address}</Text>

                <View style={styles.actionRow}>
                  <Pressable
                    style={styles.mapsButton}
                    onPress={() => openInMaps(store.latitude, store.longitude, store.name)}
                  >
                    <Text style={styles.mapsButtonText}>[ MAPS ]</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => handleAimStore(store.id)}
                    style={[
                      styles.aimButton,
                      isTargeted && styles.aimButtonTargeted,
                    ]}
                    disabled={isTargeted}
                  >
                    <Text
                      style={[
                        styles.aimButtonText,
                        isTargeted && styles.aimButtonTextTargeted,
                      ]}
                    >
                      {isTargeted ? '[ AIMED ✓ ]' : '[ AIM → ]'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.bg,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.tickDim,
  },
  backButton: {
    paddingVertical: 5,
  },
  backText: {
    fontFamily: theme.fonts.pixel,
    fontSize: 22,
    color: theme.colors.textPrimary,
  },
  scrollContainer: {
    flex: 1,
  },
  listContent: {
    padding: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: theme.colors.cardBg,
    borderWidth: 1,
    borderColor: theme.colors.cardBorder,
    padding: 20,
    marginBottom: 16,
  },
  cardClosed: {
    opacity: 0.4,
  },
  cardTargeted: {
    borderColor: theme.colors.cardBorderActive,
  },
  storeName: {
    fontFamily: theme.fonts.pixel,
    fontSize: 20,
    color: theme.colors.textPrimary,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  stars: {
    fontFamily: theme.fonts.pixel,
    fontSize: 13,
    color: theme.colors.starGold,
    marginRight: 6,
  },
  ratingText: {
    fontFamily: theme.fonts.pixel,
    fontSize: 13,
    color: theme.colors.textDim,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  distanceText: {
    fontFamily: theme.fonts.pixel,
    fontSize: 13,
    color: theme.colors.textDim,
  },
  statusPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  statusPillText: {
    fontFamily: theme.fonts.pixel,
    fontSize: 11,
    color: theme.colors.textPrimary,
    fontWeight: 'bold',
  },
  hoursText: {
    fontFamily: theme.fonts.pixel,
    fontSize: 12,
    color: theme.colors.textDim,
    marginBottom: 4,
  },
  addressText: {
    fontFamily: theme.fonts.pixel,
    fontSize: 12,
    color: theme.colors.textMuted,
    marginBottom: 16,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
  },
  mapsButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: theme.colors.textDim,
  },
  mapsButtonText: {
    fontFamily: theme.fonts.pixel,
    fontSize: 14,
    color: theme.colors.textDim,
  },
  aimButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: theme.colors.textPrimary,
  },
  aimButtonTargeted: {
    borderColor: theme.colors.cardBorderActive,
  },
  aimButtonText: {
    fontFamily: theme.fonts.pixel,
    fontSize: 14,
    color: theme.colors.textPrimary,
  },
  aimButtonTextTargeted: {
    color: theme.colors.cardBorderActive,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: theme.fonts.pixel,
    fontSize: 22,
    color: theme.colors.textPrimary,
  },
  emptySub: {
    fontFamily: theme.fonts.pixel,
    fontSize: 14,
    color: theme.colors.textDim,
    marginTop: 10,
  },
});
