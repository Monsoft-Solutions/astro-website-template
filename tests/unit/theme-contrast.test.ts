import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

const css = readFileSync('src/styles/global.css', 'utf8');

/** `--color-*` declarations of the block that starts at `opening`. */
function colorsIn(opening: string): Record<string, string> {
  const start = css.indexOf(opening);
  if (start === -1) throw new Error(`"${opening}" is not in global.css`);
  const block = css.slice(start, css.indexOf('\n}', start));
  return Object.fromEntries(
    block.matchAll(/--color-([\w-]+):\s*([^;]+);/g).map(([, name, value]) => [name, value]),
  ) as Record<string, string>;
}

function linearRgb(color: string): number[] {
  const oklch = /^oklch\(([\d.]+)(%?)\s+([\d.]+)\s+([\d.]+)\)$/.exec(color);
  if (oklch) {
    const [, lightness, percent, chroma, hue] = oklch;
    const L = Number(lightness) / (percent ? 100 : 1);
    const radians = (Number(hue) * Math.PI) / 180;
    const a = Number(chroma) * Math.cos(radians);
    const b = Number(chroma) * Math.sin(radians);
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    return [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ].map((channel) => Math.min(1, Math.max(0, channel)));
  }
  const hex = /^#([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(color);
  if (!hex) throw new Error(`Write "${color}" as oklch(L C H) or #rrggbb so it can be checked.`);
  return hex.slice(1).map((pair) => {
    const channel = Number.parseInt(pair, 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
}

const luminance = (color: string) => {
  const [red = 0, green = 0, blue = 0] = linearRgb(color);
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const theme = colorsIn('@theme {');
const surfaces = {
  default: theme,
  inverse: { ...theme, ...colorsIn('@utility surface-inverse {') },
};

const pairs: [foreground: string, background: string, minimum: number][] = [
  ...['ink', 'link', 'link-hover', 'error'].map((name): [string, string, number] => [
    name,
    'surface',
    4.5,
  ]),
  ['on-action', 'action', 4.5],
  ['on-action', 'action-hover', 4.5],
  // WCAG 1.4.11: control outlines, the focus ring and the button itself.
  ...['line', 'focus', 'action'].map((name): [string, string, number] => [name, 'surface', 3]),
];

function resolve(colors: Record<string, string>, name: string): string {
  const value = colors[name];
  if (!value) throw new Error(`--color-${name} is not defined`);
  const reference = /^var\(--color-([\w-]+)\)$/.exec(value)?.[1];
  return reference ? resolve(colors, reference) : value;
}

function contrast(colors: Record<string, string>, foreground: string, background: string): number {
  const [darker = 0, lighter = 0] = [foreground, background]
    .map((name) => luminance(resolve(colors, name)))
    .sort((a, b) => a - b);
  return (lighter + 0.05) / (darker + 0.05);
}

/** The rebrand `theming.md` describes: another hue on the colors of what you can click. */
function withHue(colors: Record<string, string>, hue: number): Record<string, string> {
  return Object.fromEntries(
    Object.entries(colors).map(([name, value]) => [
      name,
      /^action(?:-hover)?$/.test(name)
        ? value.replace(/[\d.]+\)$/, () => `${String(hue)})`)
        : value,
    ]),
  );
}

describe.each(Object.entries(surfaces))('%s surface', (_, colors) => {
  it.each(pairs)('%s on %s reaches %d:1', (foreground, background, minimum) => {
    expect(contrast(colors, foreground, background)).toBeGreaterThanOrEqual(minimum);
  });

  // A site may set its own colors, which no longer turn; theirs are checked above.
  const turns = ['action', 'action-hover'].every((name) => colors[name]?.startsWith('oklch('));
  it.runIf(turns)('keeps every pair in any hue', () => {
    const failures: string[] = [];
    for (let hue = 0; hue < 360; hue += 5) {
      const turned = withHue(colors, hue);
      for (const [foreground, background, minimum] of pairs) {
        const ratio = contrast(turned, foreground, background);
        if (ratio < minimum) {
          failures.push(`${foreground} on ${background}, hue ${String(hue)}: ${ratio.toFixed(2)}`);
        }
      }
    }
    expect(failures).toEqual([]);
  });
});
