import { mainNavigation, type NavItem, type NavLink } from '@data/navigation';
import { type Locale, useTranslations } from '@i18n/index';
import { getOrderedEntries } from '@utils/collections';
import { entryPath, getLocalizedPath, navLabel } from '@utils/i18n';

export interface HeaderLink {
  label: string;
  href: string;
  external: boolean;
  /** The page being viewed. */
  current: boolean;
}

export interface HeaderGroup {
  label: string;
  links: HeaderLink[];
  /** The page being viewed is one of `links`. */
  current: boolean;
}

export type HeaderItem = HeaderLink | HeaderGroup;

/** `mainNavigation` with labels, URLs and collection entries for one locale. */
export async function resolveHeaderNavigation(
  locale: Locale,
  pathname: string,
  items: readonly NavItem[] = mainNavigation,
): Promise<HeaderItem[]> {
  const t = useTranslations(locale);
  const toLink = (link: NavLink): HeaderLink => {
    const href = link.external ? link.href : getLocalizedPath(link.href, locale);
    const external = link.external ?? false;
    return { label: t.nav[link.key], href, external, current: pathname === href };
  };

  const resolved = await Promise.all(
    items.map(async (item): Promise<HeaderItem[]> => {
      if (!('links' in item)) return [toLink(item)];
      const { entries: collection } = item;
      const entries = collection ? await getOrderedEntries(collection, locale) : [];
      const links = [
        ...item.links.map(toLink),
        ...entries.map((entry) => {
          const href = entryPath(entry.collection, entry);
          return { label: entry.data.name, href, external: false, current: pathname === href };
        }),
      ];
      return links.length < 2
        ? links
        : [{ label: navLabel(t, item.key), links, current: links.some((l) => l.current) }];
    }),
  );
  return resolved.flat();
}
