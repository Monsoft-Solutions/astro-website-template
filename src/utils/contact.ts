import { type ContactInfo, type PostalAddressData, siteData } from '@data/site-data';

/** `tel:` URI from an E.164 number. Strips formatting so a display string still works. */
export function phoneHref(phone: string): string {
  return `tel:${phone.replaceAll(/[^\d+]/g, '')}`;
}

/** The human-formatted phone for UI copy, falling back to the E.164 value. */
export function phoneLabel(
  contact: Pick<ContactInfo, 'phone' | 'phoneDisplay'>,
): string | undefined {
  return contact.phoneDisplay ?? contact.phone;
}

/**
 * Address lines for display, skipping empty parts and the country when it is the site's own.
 * Empty array when no address is published.
 */
export function addressLines(
  contact: Pick<ContactInfo, 'address'>,
  homeCountry: string = siteData.legal.country,
): string[] {
  const address = contact.address;
  if (!address) return [];
  const locality = [address.city, [address.state, address.zip].filter(Boolean).join(' ')]
    .filter(Boolean)
    .join(', ');
  const country = address.country === homeCountry ? undefined : address.country;
  return [address.street, locality, country].filter((line): line is string => Boolean(line));
}

/** Google Maps search for an address; on phones it opens the maps app. */
export function mapsHref(name: string, address: PostalAddressData): string {
  // A map search needs the country even at home.
  const query = [name, ...addressLines({ address }, '')].join(', ');
  return `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query }).toString()}`;
}
