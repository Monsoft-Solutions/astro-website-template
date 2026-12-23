import type { Locale } from '@i18n/index';
import type { AreaImage } from '@utils/section-types';

/**
 * A wide picture under the hero's words, for a business people choose by its looks. Off while
 * undefined. Import the file from `src/assets/` so phones get a smaller copy:
 *
 *   import shop from '@assets/shop.jpg';
 *   export const heroImage = { src: shop, alt: { en: 'Two mechanics…', es: 'Dos mecánicos…' } };
 */
export interface HeroImage extends Omit<AreaImage, 'alt'> {
  alt: Record<Locale, string>;
}

export const heroImage = undefined as HeroImage | undefined;
