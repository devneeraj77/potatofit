export type VendorCategory =
  | "Vegetable Mandi"
  | "Organic Grocer"
  | "Dairy & Protein"
  | "Supplements & Superfoods";

export interface MapVendor {
  id: string;
  name: string;
  city: string;
  category: VendorCategory;
  contactName: string;
  phone: string;
  status: "Active" | "Pending Review" | "Paused";
  athletesMapped: number;
  rating: number;
  verified: boolean;
  specialties: string[];
  lat: number;
  lng: number;
}

export interface SavedUserLocation {
  label: string;
  city: string;
  lat: number;
  lng: number;
}

export interface WalkingMetrics {
  straightKm: number;
  walkingKm: number;
  walkingMinutes: number;
  formattedDistance: string;
  formattedTime: string;
}

export const USER_LOCATION_PRESETS: SavedUserLocation[] = [
  { label: "Vijay Nagar Square, Indore", city: "Indore, MP", lat: 22.7533, lng: 75.8937 },
  { label: "Lajpat Nagar Central, Delhi", city: "Delhi NCR", lat: 28.5677, lng: 77.2433 },
  { label: "Arera Colony E-4, Bhopal", city: "Bhopal, MP", lat: 23.2266, lng: 77.4342 },
  { label: "Indiranagar 100ft Rd, Bengaluru", city: "Bengaluru, KA", lat: 12.9784, lng: 77.6408 },
];

export const USER_LOCATION_STORAGE_KEY = "uchitatvam_user_location_v1";

/**
 * Haversine distance adjusted by 1.25x pedestrian road network factor.
 * Average brisk walking pace: 4.8 km/h.
 */
export function calculateWalkingMetrics(
  fromLat: number,
  fromLng: number,
  toLat: number,
  toLng: number
): WalkingMetrics {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(toLat - fromLat);
  const dLng = toRad(toLng - fromLng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(fromLat)) *
      Math.cos(toRad(toLat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const straightKm = R * c;
  const walkingKm = straightKm * 1.25;
  const walkingMinutes = Math.max(1, Math.round((walkingKm / 4.8) * 60));

  const formattedDistance =
    walkingKm < 1
      ? `${Math.round(walkingKm * 1000)} m`
      : walkingKm < 100
      ? `${walkingKm.toFixed(1)} km`
      : `${Math.round(walkingKm)} km`;

  const formattedTime =
    walkingMinutes < 60
      ? `${walkingMinutes} min walk`
      : walkingMinutes < 24 * 60
      ? `${Math.floor(walkingMinutes / 60)}h ${walkingMinutes % 60}m walk`
      : `${(walkingMinutes / 60).toFixed(0)}h walk (inter-city)`;

  return {
    straightKm,
    walkingKm,
    walkingMinutes,
    formattedDistance,
    formattedTime,
  };
}
