# LocalBusiness JSON-LD

For a business with a physical presence or a service area (clinic, contractor, agency office), emit a LocalBusiness subtype instead of `Organization`. Everything is configured in `src/data/site-data.ts`; `BaseLayout` swaps the node via `buildBusinessSchema()` (same `@id`, so all references keep resolving).

1. `businessType`: the most specific schema.org subtype. Typed suggestions (`LocalBusinessSubtype`): `LocalBusiness`, `ProfessionalService`, `HomeAndConstructionBusiness`, `Dentist`, `MedicalBusiness`, `LegalService`, `FinancialService`, `InsuranceAgency`, `RealEstateAgent`, `HealthAndBeautyBusiness`, `FoodEstablishment`, `Store`, `AutomotiveBusiness`; any other subtype from https://schema.org/LocalBusiness#subtypes is accepted as a string. `'Organization'` keeps the plain Organization node.
2. Hours and price (LocalBusiness only):

   ```ts
   openingHours: ['Mo-Fr 09:00-17:00', 'Sa 10:00-14:00'], // → openingHoursSpecification
   priceRange: '$$',
   ```

3. Contact: `contact.phone` in E.164 (`telephone`, `tel:` links, header, action bar) + `contact.phoneDisplay` for the UI; `contact.address` with `country` as ISO 3166-1 alpha-2.
4. Service-area business without a public street address: drop `street`/`zip` (or the whole `address`) and set `areaServed`:

   ```ts
   areaServed: [{ type: 'City', name: 'Miami, FL' }, { type: 'State', name: 'Florida' }, 'Broward County'],
   ```

   Plain strings are emitted as text; `type` is one of `City`, `State`, `Country`, `AdministrativeArea`, `Place`.

## Several locations

For two or more branches that customers can visit, turn on `siteData.features.locations` and add one entry per branch in `src/data/locations/` (plus a `-<locale>` translation):

```yaml
name: Downtown
description: What is particular about this branch, in one or two sentences.
address: { street: 100 Market Street, city: Springfield, state: IL, zip: '62701', country: US }
phone: '+15555550110'
phoneDisplay: (555) 555-0110
openingHours: ['Mo-Fr 09:00-17:00', 'Sa 10:00-14:00']
geo: { latitude: 39.8, longitude: -89.64 }
mapUrl: https://maps.example.com/your-profile # defaults to a Google Maps search
businessType: Dentist # only when it differs from siteData.businessType
services: [web-development] # ids in src/data/services/
order: 1
updatedDate: 2026-03-23 # last real change; sitemap lastmod
```

`openingHours` takes days and 24 h times: `Mo-Fr 09:00-17:00`, `Sa,Su 10:00-14:00`, `Fr-Mo 10:00-16:00` (across the weekend), `Mo-Su 00:00-24:00`. Days left out show as closed.

Each page shows the address, hours, phone, map link and services, and emits its own LocalBusiness node whose `parentOrganization` is the site's organization. With a single location, leave the flag off and use `siteData.contact`.

❌ **Don't make a page per city you serve.** Pages that only swap the city name are doorway pages under Google's spam policies: they can be dropped from the index and drag the rest of the site down. A location page needs a real address and text that is true of that branch only: how to get there, parking, who works there, what is offered there and nowhere else. If you can't write that, list the city in `areaServed` instead.

## Verify

`pnpm build && pnpm check:seo`, then check the first `@graph` node in `.cloudflare/output/v1/workers/default/assets/index.html` has the subtype, `telephone`, `address`/`areaServed` and `openingHoursSpecification`; validate it at https://validator.schema.org/.
