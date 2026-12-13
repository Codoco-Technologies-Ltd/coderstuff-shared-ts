import assert from "node:assert/strict";
import { test } from "node:test";
import { tokens, tokensToCss } from "./tokens.ts";

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi! + 0.05) / (lo! + 0.05);
}

test("colours meet WCAG 2.2 AA in light and dark", () => {
  const text = ["text", "text-muted", "accent", "success", "warning", "danger", "leave", "neutral"];
  for (const [mode, c] of Object.entries(tokens.color)) {
    for (const background of [c.surface, c["surface-raised"], c.ground]) {
      for (const name of text) {
        const value = c[name as keyof typeof c];
        assert.ok(contrast(value, background) >= 4.5, `${mode} ${name} on ${background}`);
      }
      // Control borders and focus rings are non-text: 3:1.
      for (const name of ["border-control", "focus"] as const) {
        assert.ok(contrast(c[name], background) >= 3, `${mode} ${name} on ${background}`);
      }
    }
    for (const fill of [c.primary, c["primary-end"]]) {
      // Chosen bright orange: 3:1 (large or bold text), not the 4.5:1 of body text.
      assert.ok(contrast(c["on-primary"], fill) >= 3, `${mode} on-primary on ${fill}`);
    }
  }
});

test("writes light values on :root and dark values on .dark", () => {
  const css = tokensToCss();
  assert.match(css, /:root \{[^}]*--cs-color-primary: #f4470c;/);
  assert.match(css, /\.dark \{[^}]*--cs-color-primary: #f4470c;/);
  assert.match(css, /\.dark \{[^}]*--cs-gradient-backdrop: radial-gradient/);
});
