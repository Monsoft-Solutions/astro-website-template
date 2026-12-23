/** Colors of the generated social cards (`/og/*.png`), as `[red, green, blue]`. */
type Color = [number, number, number];

interface OgTheme {
  background: Color;
  title: Color;
  description: Color;
}

export const ogTheme: OgTheme = {
  background: [255, 255, 255],
  title: [0, 0, 0],
  description: [0, 0, 0],
};
