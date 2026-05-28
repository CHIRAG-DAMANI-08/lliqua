import { Store } from '../context/StoreContext';

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
];

interface OverpassNode {
  type: string;
  id: number;
  lat: number;
  lon: number;
  tags?: {
    name?: string;
    'opening_hours'?: string;
    phone?: string;
    website?: string;
    'addr:street'?: string;
    'addr:housenumber'?: string;
    'addr:city'?: string;
    [key: string]: string | undefined;
  };
}

interface OverpassResponse {
  elements: OverpassNode[];
}

function generateDeterministicRating(id: number, name: string): { rating: number; reviewCount: number } {
  let hash = 0;
  const str = `${id}-${name}`;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  const absHash = Math.abs(hash);
  const rating = 2.5 + ((absHash % 250) / 100);
  const reviewCount = 10 + (absHash % 490);
  return { rating: Math.round(rating * 10) / 10, reviewCount };
}

function parseOpenStatus(hoursTag?: string): { isOpen: boolean; display: string } {
  if (!hoursTag) return { isOpen: true, display: 'Hours unknown' };
  try {
    if (hoursTag === '24/7') return { isOpen: true, display: 'Open 24/7' };
    const now = new Date();
    const currentHour = now.getHours();
    const timeMatch = hoursTag.match(/(\d{1,2}):(\d{2})\s*-\s*(\d{1,2}):(\d{2})/);
    if (timeMatch) {
      const openHour = parseInt(timeMatch[1], 10);
      const closeHour = parseInt(timeMatch[3], 10);
      const isOpen = currentHour >= openHour && currentHour < closeHour;
      return {
        isOpen,
        display: isOpen
          ? `Closes ${closeHour > 12 ? closeHour - 12 : closeHour}:${timeMatch[4]} ${closeHour >= 12 ? 'PM' : 'AM'}`
          : `Opens ${openHour > 12 ? openHour - 12 : openHour}:${timeMatch[2]} ${openHour >= 12 ? 'PM' : 'AM'}`,
      };
    }
    return { isOpen: true, display: hoursTag };
  } catch {
    return { isOpen: true, display: 'Hours unknown' };
  }
}

function buildAddress(tags?: OverpassNode['tags']): string {
  if (!tags) return 'Address unknown';
  const parts = [tags['addr:housenumber'], tags['addr:street'], tags['addr:city']].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : 'Address unknown';
}

async function tryFetch(endpoint: string, query: string): Promise<OverpassResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const url = `${endpoint}?data=${encodeURIComponent(query)}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'User-Agent': 'LiquaStoFinder/1.0',
        'Accept': 'application/json',
      },
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      throw new Error(`HTTP ${response.status}: ${text.substring(0, 200)}`);
    }

    return await response.json();
  } catch (error) {
    clearTimeout(timeout);
    throw error;
  }
}

/**
 * Fetch ALL liquor stores within 5km radius.
 * Searches shop=alcohol and shop=wine (wine shops in India = liquor stores).
 */
export async function fetchOverpassStores(
  lat: number,
  lng: number
): Promise<Store[]> {
  const radiusMeters = 5000; // 5km
  const latStr = lat.toFixed(6);
  const lngStr = lng.toFixed(6);

  const query = `[out:json][timeout:30];(`
    + `node["shop"="alcohol"](around:${radiusMeters},${latStr},${lngStr});`
    + `node["shop"="wine"](around:${radiusMeters},${latStr},${lngStr});`
    + `);out;`;

  let lastError: Error | null = null;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    try {
      console.log(`Trying Overpass: ${endpoint} (${radiusMeters}m)`);
      const data = await tryFetch(endpoint, query);

      const stores: Store[] = data.elements
        .filter((el) => el.lat && el.lon)
        .map((el) => {
          const name = el.tags?.name || 'Unnamed Store';
          const { rating, reviewCount } = generateDeterministicRating(el.id, name);
          const { isOpen, display } = parseOpenStatus(el.tags?.['opening_hours']);
          return {
            id: `osm-${el.id}`,
            name: name.toUpperCase(),
            latitude: el.lat,
            longitude: el.lon,
            rating,
            reviewCount,
            openStatus: isOpen,
            hoursDisplay: display,
            address: buildAddress(el.tags),
            distance: 0, // placeholder — OSRM fills real road distance in StoreContext
          };
        });

      console.log(`Found ${stores.length} stores within ${radiusMeters}m`);
      return stores;
    } catch (error) {
      console.warn(`Overpass failed (${endpoint}):`, error);
      lastError = error as Error;
    }
  }

  console.error('All Overpass endpoints failed:', lastError);
  return [];
}
