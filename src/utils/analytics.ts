import { siteData } from '@data/site-data';
import { PUBLIC_GA_MEASUREMENT_ID } from 'astro:env/client';

export const gaMeasurementId: string =
  siteData.analytics?.ga4MeasurementId ?? PUBLIC_GA_MEASUREMENT_ID ?? '';

export const analyticsEnabled = gaMeasurementId !== '';

/** `localStorage` key holding the visitor's choice. */
export const CONSENT_STORAGE_KEY = 'cookie-consent';

export type ConsentChoice = 'accepted' | 'declined';

declare global {
  var gtag: ((...args: unknown[]) => void) | undefined;
}

function hasAnalyticsConsent(): boolean {
  try {
    return localStorage.getItem(CONSENT_STORAGE_KEY) === 'accepted';
  } catch {
    return false;
  }
}

/**
 * Client-side GA4 event helper. A no-op until the visitor has accepted
 * analytics cookies, so components can call it unconditionally.
 */
export function trackEvent(name: string, params: Record<string, unknown> = {}): void {
  if (!hasAnalyticsConsent() || typeof globalThis.gtag !== 'function') return;
  globalThis.gtag('event', name, params);
}
