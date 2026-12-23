import { type Draft, dropDraft, readDraft, writeDraft } from '@utils/form-draft';
import { errorId } from '@utils/form-fields';
import {
  type FieldErrorCode,
  FORM_ERROR,
  FORM_FIELD_PARAM,
  FORM_REASON_PARAM,
  FORM_STATUS_PARAM,
  HONEYPOT_FIELD,
} from '@utils/form-status';

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** Input types whose value must not be stored, cannot be restored, or is not the visitor's. */
const UNSAVED_TYPES = new Set(['hidden', 'password', 'file', 'submit', 'button', 'reset', 'image']);

function isControl(element: unknown): element is Control {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLSelectElement ||
    element instanceof HTMLTextAreaElement
  );
}

function isCheckable(control: Control): control is HTMLInputElement {
  return control.type === 'checkbox' || control.type === 'radio';
}

function controlsOf(form: HTMLFormElement): Control[] {
  return [...form.elements].filter(isControl);
}

function savedControls(form: HTMLFormElement): Control[] {
  return controlsOf(form).filter(
    ({ name, type }) => name && name !== HONEYPOT_FIELD && !UNSAVED_TYPES.has(type),
  );
}

/** All controls that share a `name`: radios, a checkbox group, or just the control itself. */
function groupOf(form: HTMLFormElement, { name }: Control): Control[] {
  return controlsOf(form).filter((control) => control.name === name);
}

function saveDraft(form: HTMLFormElement, id: string): void {
  const data = new FormData(form);
  const draft: Draft = {};
  for (const { name } of savedControls(form)) {
    draft[name] ??= data.getAll(name).filter((value) => typeof value === 'string');
  }
  writeDraft(id, draft);
}

function isUntouched(control: Control): boolean {
  if (control instanceof HTMLSelectElement) {
    // A clone starts from the markup's selection, including the implicit first option.
    const { options } = control.cloneNode(true) as HTMLSelectElement;
    return [...control.options].every(
      ({ selected, index }) => selected === options[index]?.selected,
    );
  }
  return isCheckable(control)
    ? control.checked === control.defaultChecked
    : control.value === control.defaultValue;
}

/** On a slow connection the visitor may be editing before this script runs: their edits win. */
function restoreDraft(form: HTMLFormElement, draft: Draft): void {
  const controls = savedControls(form);
  // Settled before restoring anything, because checking one radio unchecks another.
  const edited = new Set(
    controls.filter((control) =>
      (control.type === 'radio' ? groupOf(form, control) : [control]).some(
        (member) => !isUntouched(member),
      ),
    ),
  );
  for (const control of controls) {
    const values = draft[control.name];
    if (!values) continue;
    const restore = !edited.has(control);
    if (control instanceof HTMLSelectElement) {
      if (!restore) continue;
      for (const option of control.options) option.selected = values.includes(option.value);
    } else if (isCheckable(control)) {
      if (restore) control.checked = values.includes(control.value);
    } else {
      // Text controls that share a name take one value each, whether it is restored or not.
      const value = values.shift() ?? '';
      if (restore) control.value = value;
    }
  }
}

function errorElement(control: Control): HTMLElement | null {
  return document.querySelector<HTMLElement>(`#${CSS.escape(errorId(control.id))}`);
}

function showFieldError(control: Control, code: string): boolean {
  const element = errorElement(control);
  if (!element) return false;
  const messages = JSON.parse(element.dataset.messages ?? '{}') as Record<string, string>;
  // `code` can come from the URL, so look it up as an own key only.
  element.textContent = (Object.hasOwn(messages, code) ? messages[code] : messages.invalid) ?? '';
  element.hidden = false;
  control.setAttribute('aria-invalid', 'true');
  return true;
}

function clearFieldErrors(controls: Control[]): void {
  for (const control of controls) {
    const element = errorElement(control);
    if (!element) continue;
    element.textContent = '';
    element.hidden = true;
    control.removeAttribute('aria-invalid');
  }
}

/** Have screen readers speak `message` where no focus change makes them read it. */
function announce(form: HTMLFormElement, message: string): void {
  const region = form.querySelector<HTMLElement>('[data-announcer]');
  if (!region) return;
  region.textContent = '';
  // Emptied a frame earlier, so the same message twice in a row still counts as a change.
  requestAnimationFrame(() => {
    region.textContent = message;
  });
}

function validityCode({ validity, type }: Control): FieldErrorCode {
  if (validity.valueMissing) return 'required';
  if (type === 'email' && validity.typeMismatch) return 'email';
  if (validity.tooShort) return 'tooShort';
  if (validity.tooLong) return 'tooLong';
  return 'invalid';
}

/**
 * Handling the URL's `#fragment` resets focus, and the browser does that in the first
 * frame after load at the latest. Skipped when the visitor has focused something meanwhile.
 */
function focusOnceLoaded(element: HTMLElement): void {
  const focus = () =>
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) element.focus();
    });
  if (document.readyState === 'complete') focus();
  else addEventListener('load', focus, { once: true });
}

/** Reveal the alert and field errors a redirect asks for, then focus what needs attention. */
function showResult(form: HTMLFormElement, status: string, params: URLSearchParams): void {
  const alert = form.querySelector<HTMLElement>(`[data-status="${CSS.escape(status)}"]`);
  if (!alert) return;
  alert.hidden = false;
  const reason = params.get(FORM_REASON_PARAM) ?? '';
  const detail = alert.querySelector<HTMLElement>(`[data-reason="${CSS.escape(reason)}"]`);
  if (detail) detail.hidden = false;

  const codes = new Map(
    params.getAll(FORM_FIELD_PARAM).map((entry) => {
      const dot = entry.lastIndexOf('.');
      return [entry.slice(0, dot), entry.slice(dot + 1)];
    }),
  );
  let target: HTMLElement | undefined;
  for (const control of controlsOf(form)) {
    const code = codes.get(control.name);
    if (!code || !showFieldError(control, code)) continue;
    // One message per name: the first control of a group carries it.
    codes.delete(control.name);
    target ??= control;
  }
  focusOnceLoaded(target ?? alert);
}

/**
 * Progressive enhancement for `<Form>`; without it the form still posts and redirects.
 *
 * - What the visitor typed survives a rejected submission: it is kept in this tab's
 *   session storage on submit, put back when the redirect reports an error for this
 *   form, and dropped on any other visit (success included). `BaseLayout` drops it on
 *   pages without the form.
 * - The redirect's `#fragment` names the form, so its alert and field errors show there only.
 * - Native validation messages show next to the field in the page's language instead of in
 *   the browser's bubble.
 */
export function setupForm(form: HTMLFormElement): void {
  // Not `form.id`: a control named "id" would shadow it.
  const id = form.getAttribute('id') ?? '';
  const params = new URLSearchParams(location.search);
  const status = location.hash === `#${id}` ? params.get(FORM_STATUS_PARAM) : null;

  if (status === FORM_ERROR) {
    const draft = readDraft(id);
    if (draft) restoreDraft(form, draft);
    // Keep edits made after the error through a reload, unless a later submit dropped the draft.
    addEventListener('pagehide', () => {
      if (readDraft(id)) saveDraft(form, id);
    });
  } else {
    dropDraft(id);
  }
  if (status) showResult(form, status, params);

  form.addEventListener('submit', () => {
    saveDraft(form, id);
  });
  form.addEventListener('input', ({ target }) => {
    if (!isControl(target)) return;
    clearFieldErrors(groupOf(form, target));
    announce(form, '');
  });
  // `invalid` does not bubble; it fires on every invalid control, in document order.
  form.addEventListener(
    'invalid',
    (event) => {
      const control = event.target;
      // Site-defined messages and controls without an error element keep the browser's bubble.
      if (!isControl(control) || control.validity.customError) return;
      // A required radio group fails on every radio at once; other controls fail on their own.
      const shown = control.type === 'radio' ? (groupOf(form, control)[0] ?? control) : control;
      if (!showFieldError(shown, validityCode(control))) return;
      event.preventDefault();
      if (controlsOf(form).find((c) => c.matches(':invalid')) !== control) return;
      // Enter submits from inside a field, and focusing a focused field announces nothing.
      if (document.activeElement === control)
        announce(form, errorElement(shown)?.textContent ?? '');
      else control.focus();
    },
    { capture: true },
  );
}
