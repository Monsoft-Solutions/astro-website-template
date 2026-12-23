import type { SiteData } from '@data/site-data';

import { ref, schemaIds } from './ids';
import {
  buildOffer,
  buildPostalAddress,
  type OfferInput,
  type PostalAddressInput,
} from './primitives';
import type { SchemaObject } from './types';

export type EventStatus =
  'EventScheduled' | 'EventCancelled' | 'EventPostponed' | 'EventRescheduled' | 'EventMovedOnline';

export type EventAttendanceMode =
  'OfflineEventAttendanceMode' | 'OnlineEventAttendanceMode' | 'MixedEventAttendanceMode';

export interface EventSchemaOptions {
  name: string;
  description: string;
  url: string;
  site: SiteData;
  /** ISO 8601 date or date-time string. */
  startDate: string;
  /** ISO 8601 date or date-time string. */
  endDate?: string;
  eventStatus?: EventStatus;
  eventAttendanceMode?: EventAttendanceMode;
  /** Physical location (omit for fully virtual events — provide `virtualLocationUrl` instead). */
  location?: {
    name: string;
    address: PostalAddressInput;
  };
  /** URL where attendees join (online or hybrid events). */
  virtualLocationUrl?: string;
  image?: string;
  offer?: OfferInput;
}

export function buildEventSchema(options: EventSchemaOptions): SchemaObject {
  const schema: SchemaObject = {
    '@type': 'Event',
    '@id': schemaIds.event(options.url),
    name: options.name,
    description: options.description,
    url: options.url,
    startDate: options.startDate,
    organizer: ref(schemaIds.organization(options.site.url)),
  };
  if (options.endDate) schema.endDate = options.endDate;
  if (options.eventStatus) {
    schema.eventStatus = `https://schema.org/${options.eventStatus}`;
  }
  if (options.eventAttendanceMode) {
    schema.eventAttendanceMode = `https://schema.org/${options.eventAttendanceMode}`;
  }

  const locations: SchemaObject[] = [];
  if (options.location) {
    locations.push({
      '@type': 'Place',
      name: options.location.name,
      address: buildPostalAddress(options.location.address),
    });
  }
  if (options.virtualLocationUrl) {
    locations.push({ '@type': 'VirtualLocation', url: options.virtualLocationUrl });
  }
  if (locations.length === 1) schema.location = locations[0];
  if (locations.length > 1) schema.location = locations;

  if (options.image) {
    schema.image = { '@type': 'ImageObject', url: options.image };
  }
  if (options.offer) {
    schema.offers = buildOffer(options.offer, options.url);
  }
  return schema;
}
