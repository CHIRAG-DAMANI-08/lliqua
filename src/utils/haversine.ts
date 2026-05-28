/**
 * Haversine formula — straight-line distance in meters (fallback only).
 */
export function haversine(
  lat1: number, lon1: number,
  lat2: number, lon2: number
): number {
  const R = 6371000;
  const toRad = (deg: number) => deg * (Math.PI / 180);

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Get exact road distance from OSRM route API for a single origin→destination pair.
 * Uses driving profile for accuracy matching Google Maps.
 */
async function getRouteDistance(
  fromLat: number, fromLng: number,
  toLat: number, toLng: number
): Promise<number | null> {
  try {
    // OSRM uses lng,lat order
    const url = `https://router.project-osrm.org/route/v1/driving/${fromLng},${fromLat};${toLng},${toLat}?overview=false`;

    const response = await fetch(url, {
      headers: { 'User-Agent': 'LiquaStoFinder/1.0' },
    });

    if (!response.ok) return null;

    const data = await response.json();

    if (data.code === 'Ok' && data.routes && data.routes[0]) {
      return data.routes[0].distance; // exact road distance in meters
    }

    return null;
  } catch {
    return null;
  }
}

/**
 * Get exact road distances from user to all stores using OSRM route API.
 * Makes parallel requests for speed. Falls back to haversine per-store on failure.
 */
export async function getRoadDistances(
  userLat: number,
  userLng: number,
  destinations: Array<{ latitude: number; longitude: number }>
): Promise<number[]> {
  if (destinations.length === 0) return [];

  try {
    // Fire all route requests in parallel
    const results = await Promise.all(
      destinations.map(d =>
        getRouteDistance(userLat, userLng, d.latitude, d.longitude)
      )
    );

    // Fill in haversine fallback for any that failed
    return results.map((dist, i) =>
      dist !== null
        ? dist
        : haversine(userLat, userLng, destinations[i].latitude, destinations[i].longitude)
    );
  } catch (error) {
    console.warn('OSRM batch failed, falling back to haversine:', error);
    return destinations.map(d =>
      haversine(userLat, userLng, d.latitude, d.longitude)
    );
  }
}

/**
 * Format meters into human-readable distance.
 */
export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)} M`;
  }
  return `${(meters / 1000).toFixed(1)} KM`;
}
