import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { fetchOverpassStores } from '../hooks/useOverpass';
import { getRoadDistances, haversine } from '../utils/haversine';

export interface Store {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  rating: number;
  reviewCount: number;
  openStatus: boolean;
  hoursDisplay: string;
  address: string;
  distance: number; // road distance in meters from user
}

export interface Coordinates {
  latitude: number;
  longitude: number;
}

interface StoreContextProps {
  stores: Store[];
  setStores: (stores: Store[]) => void;
  selectedStoreId: string | null;
  setSelectedStoreId: (id: string | null) => void;
  selectedStore: Store | null;
  userLocation: Coordinates | null;
  setUserLocation: (coords: Coordinates | null) => void;
  isLocating: boolean;
  setIsLocating: (locating: boolean) => void;
  refreshStores: (coords: Coordinates) => Promise<void>;
  hasFetched: boolean;
}

const StoreContext = createContext<StoreContextProps | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [stores, setStores] = useState<Store[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [hasFetched, setHasFetched] = useState<boolean>(false);

  // Auto-select nearest store (first in list = closest)
  useEffect(() => {
    if (stores.length > 0 && !selectedStoreId) {
      setSelectedStoreId(stores[0].id);
    }
  }, [stores, selectedStoreId]);

  const selectedStore = stores.find(s => s.id === selectedStoreId) || null;

  const refreshStores = useCallback(async (coords: Coordinates) => {
    setIsLocating(true);
    try {
      const fetched = await fetchOverpassStores(coords.latitude, coords.longitude);

      if (fetched.length === 0) {
        setStores([]);
        setSelectedStoreId(null);
        setUserLocation(coords);
        setHasFetched(true);
        return;
      }

      // Get real road distances from OSRM (single API call for all stores)
      const roadDistances = await getRoadDistances(
        coords.latitude,
        coords.longitude,
        fetched.map(s => ({ latitude: s.latitude, longitude: s.longitude }))
      );

      // Attach distances and sort closest → farthest
      const withDistances: Store[] = fetched.map((store, i) => ({
        ...store,
        distance: roadDistances[i] || haversine(coords.latitude, coords.longitude, store.latitude, store.longitude),
      }));

      withDistances.sort((a, b) => a.distance - b.distance);

      setStores(withDistances);
      setUserLocation(coords);
      setHasFetched(true);

      // Select closest store
      if (withDistances.length > 0) {
        setSelectedStoreId(withDistances[0].id);
      } else {
        setSelectedStoreId(null);
      }
    } catch (error) {
      console.error('Failed to refresh stores:', error);
    } finally {
      setIsLocating(false);
    }
  }, []);

  return (
    <StoreContext.Provider
      value={{
        stores,
        setStores,
        selectedStoreId,
        setSelectedStoreId,
        selectedStore,
        userLocation,
        setUserLocation,
        isLocating,
        setIsLocating,
        refreshStores,
        hasFetched,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
