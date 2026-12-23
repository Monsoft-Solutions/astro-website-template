/** Props shared by every form control component (`Input`, `TextArea`, `Select`, `Checkbox`). */
export interface FieldProps {
  /** `id` of the `<Form>` around the control; keeps ids unique when a page has several forms. */
  form: string;
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  /** Shown when the field is empty: say what to write. Without it, a general sentence is used. */
  requiredMessage?: string;
  /** Override when one form repeats a `name` (a checkbox group); its first control shows the error. */
  id?: string;
  class?: string;
}

export const hintId = (fieldId: string) => `${fieldId}-hint`;
export const errorId = (fieldId: string) => `${fieldId}-error`;

/**
 * Attributes that tie a control to the label, hint and error rendered around it. Merge them
 * over the caller's own into one object: Astro prints an attribute set by two spreads twice,
 * and browsers ignore the second.
 */
export function controlAttributes({
  form,
  name,
  hint,
  required = false,
  id = `${form}-${name}`,
  describedBy,
}: Omit<FieldProps, 'label' | 'class' | 'requiredMessage'> & {
  /** The caller's own `aria-describedby`, kept in front of the hint and error. */
  describedBy?: string | null;
}) {
  return {
    id,
    name,
    required,
    'aria-describedby': [describedBy, hint && hintId(id), errorId(id)].filter(Boolean).join(' '),
  };
}
