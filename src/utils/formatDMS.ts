/**
 * Convert decimal degrees to DMS (Degrees, Minutes, Seconds) format.
 * Example: formatDMS(37.7749, -122.4194) → "NL 37°46'29\"  WL 122°25'9\""
 */

interface DMSResult {
  lat: string;
  lng: string;
  full: string;
}

function decimalToDMS(decimal: number): { degrees: number; minutes: number; seconds: number } {
  const abs = Math.abs(decimal);
  const degrees = Math.floor(abs);
  const minFloat = (abs - degrees) * 60;
  const minutes = Math.floor(minFloat);
  const seconds = Math.round((minFloat - minutes) * 60);
  return { degrees, minutes, seconds };
}

export function formatDMS(latitude: number, longitude: number): DMSResult {
  const latDMS = decimalToDMS(latitude);
  const lngDMS = decimalToDMS(longitude);

  const latDir = latitude >= 0 ? 'NL' : 'SL';
  const lngDir = longitude >= 0 ? 'EL' : 'WL';

  const lat = `${latDir} ${latDMS.degrees}°${latDMS.minutes}'${latDMS.seconds}"`;
  const lng = `${lngDir} ${lngDMS.degrees}°${lngDMS.minutes}'${lngDMS.seconds}"`;

  return {
    lat,
    lng,
    full: `${lat}  ${lng}`,
  };
}

/**
 * Convert heading angle (0-360) to cardinal direction string.
 * Example: getCardinal(225) → "SW"
 */
export function getCardinal(heading: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(heading / 45) % 8;
  return directions[index];
}
