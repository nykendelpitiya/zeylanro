import type { ImageAsset } from '@/types';

export type VehicleRegistrationKey =
  | 'WP-CBE-4821'
  | 'WP-CBD-7710'
  | 'WP-CAP-9034'
  | 'WP-KDH-5512'
  | 'WP-KDH-6198'
  | 'WP-NC-3410';

/**
 * Single central photo registry for all 6 vehicles (used on both the Home page and /fleet).
 * Place your manual WebP images in frontend/public/images/ (recommended 900 x 600).
 */
export const VEHICLE_IMAGES: Record<VehicleRegistrationKey, ImageAsset> = {
  // Cars (2)
  'WP-CBE-4821': {
    src: '/images/fleet-sedan.webp',
    alt: 'Private Car — Toyota Premio / Axio',
    width: 900,
    height: 600,
  },
  'WP-CBD-7710': {
    src: '/images/fleet-hybrid-car.webp',
    alt: 'Hybrid Car — Honda Grace',
    width: 900,
    height: 600,
  },
  // SUVs (1)
  'WP-CAP-9034': {
    src: '/images/fleet-suv.webp',
    alt: 'Luxury 4x4 SUV — Toyota Prado',
    width: 900,
    height: 600,
  },
  // Vans (2)
  'WP-KDH-5512': {
    src: '/images/fleet-van.webp',
    alt: 'High-Roof Van — Toyota KDH Super GL',
    width: 900,
    height: 600,
  },
  'WP-KDH-6198': {
    src: '/images/fleet-family-van.webp',
    alt: 'Family Van — Toyota KDH Flat Roof',
    width: 900,
    height: 600,
  },
  // Mini Buses (1)
  'WP-NC-3410': {
    src: '/images/fleet-coach.webp',
    alt: 'Tour Mini Bus — Toyota Coaster',
    width: 900,
    height: 600,
  },
};

export function getVehicleImageAsset(
  registrationNumber: string,
  category?: string
): ImageAsset {
  const key = registrationNumber.toUpperCase() as VehicleRegistrationKey;
  if (key in VEHICLE_IMAGES) return VEHICLE_IMAGES[key];

  const lower = (category ?? '').toLowerCase();
  if (lower.includes('suv')) return VEHICLE_IMAGES['WP-CAP-9034'];
  if (lower.includes('van')) return VEHICLE_IMAGES['WP-KDH-5512'];
  if (lower.includes('bus') || lower.includes('coach')) return VEHICLE_IMAGES['WP-NC-3410'];
  return VEHICLE_IMAGES['WP-CBE-4821'];
}
