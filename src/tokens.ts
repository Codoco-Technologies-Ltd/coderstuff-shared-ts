/**
 * The one source of colour, gradient, type, spacing and shape.
 * A tenant's branding may override `primary`, `primary-end`, `on-primary` and `accent` only.
 * Dark is the signature look; apps start with class="dark" and offer light.
 */
const light = {
  ground: "#f3f3f4",
  surface: "#ffffff",
  "surface-raised": "#f8f8f9",
  text: "#17171a",
  "text-muted": "#55555d",
  border: "#e2e2e5",
  "border-control": "#808088",
  // Filled controls. The design owner chose this bright orange: white labels on it reach
  // 3.6:1, short of the 4.5:1 AA asks of small text. Keep labels short and weight 600.
  primary: "#f4470c",
  "primary-end": "#dd3902",
  "on-primary": "#ffffff",
  // Orange as text, links, focus rings and chart lines.
  accent: "#b23806",
  focus: "#b23806",
  // Status colours, shared by attendance, leave, payroll and approvals.
  // Always show a word or icon with them; colour alone does not carry meaning.
  success: "#12703c",
  warning: "#855300",
  danger: "#b4232a",
  leave: "#6a479c",
  neutral: "#55555d",
};

export type ColorToken = keyof typeof light;

const dark: Record<ColorToken, string> = {
  ground: "#09090a",
  surface: "#121214",
  "surface-raised": "#1f1f22",
  text: "#f5f5f6",
  "text-muted": "#a4a4ab",
  border: "#2a2a2e",
  "border-control": "#72727b",
  primary: "#f4470c",
  "primary-end": "#dd3902",
  "on-primary": "#ffffff",
  accent: "#ff7a45",
  focus: "#ff7a45",
  success: "#4ade80",
  warning: "#f5b642",
  danger: "#ff6b74",
  leave: "#c3a6ee",
  neutral: "#a4a4ab",
};

const primaryGradient =
  "linear-gradient(135deg, var(--cs-color-primary), var(--cs-color-primary-end))";

/** Page backdrop, panel sheen and filled control. */
const gradient = {
  light: {
    backdrop: "radial-gradient(120% 70% at 75% 0%, #ffffff 0%, #f3f3f4 55%, #ececee 100%)",
    panel: "linear-gradient(160deg, #ffffff 0%, #f8f8f9 100%)",
    primary: primaryGradient,
  },
  dark: {
    backdrop: "radial-gradient(60% 48% at 58% 0%, #46464b 0%, #1a1a1c 55%, #08080a 100%)",
    panel: "linear-gradient(160deg, #1d1d20 0%, #111113 55%, #0d0d0f 100%)",
    primary: primaryGradient,
  },
};

const shadow = {
  light: { panel: "0 1px 2px rgb(23 23 26 / 0.06)" },
  // A lit top edge separates panels on a near-black ground.
  dark: { panel: "inset 0 1px 0 rgb(255 255 255 / 0.07)" },
};

export const tokens = {
  color: { light, dark },
  gradient,
  shadow,
  font: {
    // Space Grotesk for Latin; it has no Bangla, so Anek Bangla covers that script.
    sans: '"Space Grotesk", "Anek Bangla", system-ui, sans-serif',
  },
  /** rem, for dense screens: body is 14px at the default root size. */
  text: {
    xs: "0.75rem",
    sm: "0.8125rem",
    base: "0.875rem",
    lg: "1rem",
    xl: "1.25rem",
    "2xl": "1.5rem",
  },
  space: {
    "1": "0.25rem",
    "2": "0.5rem",
    "3": "0.75rem",
    "4": "1rem",
    "6": "1.5rem",
    "8": "2rem",
    "12": "3rem",
  },
  radius: { control: "999px", field: "10px", panel: "16px" },
} as const;

/** CSS custom properties. Dark applies under `.dark`. */
export function tokensToCss(): string {
  const block = (selector: string, entries: [string, string][]) =>
    `${selector} {\n${entries.map(([name, value]) => `  --cs-${name}: ${value};`).join("\n")}\n}\n`;
  const group = (prefix: string, values: Record<string, string>): [string, string][] =>
    Object.entries(values).map(([name, value]) => [`${prefix}-${name}`, value]);

  return (
    block(":root", [
      ...group("color", tokens.color.light),
      ...group("gradient", tokens.gradient.light),
      ...group("shadow", tokens.shadow.light),
      ...group("font", tokens.font),
      ...group("text", tokens.text),
      ...group("space", tokens.space),
      ...group("radius", tokens.radius),
    ]) +
    block(".dark", [
      ...group("color", tokens.color.dark),
      ...group("gradient", tokens.gradient.dark),
      ...group("shadow", tokens.shadow.dark),
    ])
  );
}
