import type { ImageAsset } from '@/types';

export type FleetImageKey = 'sedan' | 'suv' | 'van' | 'coach';

/**
 * Vehicle showcase photos for the Private Fleet section.
 * Place your manual WebP images in frontend/public/images/ (recommended 900x600).
 */
export const FLEET_IMAGES: Record<FleetImageKey, ImageAsset> = {
  sedan: {
    src: '/images/fleet-sedan.webp',
    alt: 'Executive Sedan — Toyota Axio or Premio chauffeur-driven in Sri Lanka',
    width: 900,
    height: 600,
  },
  suv: {
    src: '/images/fleet-suv.webp',
    alt: 'Highland Luxury SUV — Toyota Prado or Montero for Sri Lanka hill country tours',
    width: 900,
    height: 600,
  },
  van: {
    src: '/images/fleet-van.webp',
    alt: 'KDH High-Roof Van — Toyota HiAce KDH for families and small groups',
    width: 900,
    height: 600,
  },
  coach: {
    src: '/images/fleet-coach.webp',
    alt: 'Touring Mini Coach — Toyota Coaster for large group tours in Sri Lanka',
    width: 900,
    height: 600,
  },
};
