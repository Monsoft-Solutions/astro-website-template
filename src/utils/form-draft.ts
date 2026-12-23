/**
 * What the visitor typed, kept in this tab's session storage while a form is submitted.
 * Separate from `form-client` because every page loads `dropLeftoverDrafts`.
 */
export type Draft = Record<string, string[]>;

const KEY_PREFIX = 'form-draft:';

export function writeDraft(formId: string, draft: Draft): void {
  try {
    sessionStorage.setItem(KEY_PREFIX + formId, JSON.stringify(draft));
  } catch {
    // Storage is blocked or full: the form still posts, a rejected one just comes back empty.
  }
}

export function readDraft(formId: string): Draft | null {
  try {
    return JSON.parse(sessionStorage.getItem(KEY_PREFIX + formId) ?? 'null') as Draft | null;
  } catch {
    return null;
  }
}

export function dropDraft(formId: string): void {
  try {
    sessionStorage.removeItem(KEY_PREFIX + formId);
  } catch {
    // Storage is blocked, so nothing was stored.
  }
}

/** Forget what was typed into forms that are not on this page: the visitor has left them. */
export function dropLeftoverDrafts(): void {
  try {
    for (const key of Object.keys(sessionStorage)) {
      if (!key.startsWith(KEY_PREFIX)) continue;
      const formId = key.slice(KEY_PREFIX.length);
      if (!document.querySelector(`#${CSS.escape(formId)}`)) dropDraft(formId);
    }
  } catch {
    // Storage is blocked, so nothing was stored.
  }
}
