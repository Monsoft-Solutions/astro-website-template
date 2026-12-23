/**
 * Error type and stack frames, without the message: messages can quote what the
 * visitor typed, and nothing a visitor typed may reach the logs.
 */
export function describeError(error: unknown): string {
  if (!(error instanceof Error)) return `non-error value of type ${typeof error}`;
  const { name, message, stack = '' } = error;
  const header = message ? `${name}: ${message}` : name;
  return stack.startsWith(header) ? `${name}${stack.slice(header.length)}` : name;
}
