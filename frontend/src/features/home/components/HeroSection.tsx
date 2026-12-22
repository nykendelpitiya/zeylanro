import { HERO_SLIDES } from '../config/home-data';
import { HeroCarousel } from './HeroCarousel';

/**
 * Home Section 1: Cinematic Split-Horizon Hero Carousel (Server Component).
 */
export function HeroSection() {
  return <HeroCarousel slides={HERO_SLIDES} />;
}
