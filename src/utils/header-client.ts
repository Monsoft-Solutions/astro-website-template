/**
 * The header menus are `<details>`, so they open and close without JavaScript. This adds what
 * the element lacks: Escape, closing from outside, and a mobile menu that holds the page still.
 */
export function initHeader(): void {
  const header = document.querySelector<HTMLElement>('[data-site-header]');
  if (!header) return;
  const menu = header.querySelector<HTMLDetailsElement>('[data-mobile-menu]');
  const dropdowns = [...header.querySelectorAll<HTMLDetailsElement>('[data-dropdown]')];
  const root = document.documentElement;

  const holdPage = (hold: boolean) => {
    root.style.overflow = hold ? 'hidden' : '';
    for (const element of document.body.children) {
      if (element !== header && element instanceof HTMLElement) element.inert = hold;
    }
  };

  const closeOnEscape = (details: HTMLDetailsElement) => {
    details.open = false;
    details.querySelector('summary')?.focus();
  };

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const open = [menu, ...dropdowns].find((details) => details?.open);
    if (open) closeOnEscape(open);
  });

  for (const dropdown of dropdowns) {
    dropdown.addEventListener('focusout', ({ relatedTarget }) => {
      if (relatedTarget instanceof Node && !dropdown.contains(relatedTarget)) dropdown.open = false;
    });
  }
  document.addEventListener('click', ({ target }) => {
    for (const dropdown of dropdowns) {
      if (target instanceof Node && !dropdown.contains(target)) dropdown.open = false;
    }
  });

  if (!menu) return;
  menu.addEventListener('toggle', () => {
    holdPage(menu.open);
  });
  // A link to a section of this page leaves the menu open over it.
  menu.addEventListener('click', ({ target }) => {
    if (target instanceof Element && target.closest('a')) menu.open = false;
  });
  // The menu disappears on wide screens and would leave the page locked.
  const wide = matchMedia('(width >= 80rem)');
  wide.addEventListener('change', () => {
    menu.open = false;
  });
  // Going back can restore this page as it was left, menu open. `pageshow` also ends every normal
  // load, when the menu may already be in use.
  addEventListener('pageshow', ({ persisted }) => {
    if (persisted) menu.open = false;
  });
  // It may have been opened before this script ran.
  holdPage(menu.open);
}
