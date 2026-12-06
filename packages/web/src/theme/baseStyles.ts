/**
 * Theme tokens of every part's `hui-part` root, resets, and the messages and placeholders of a part. A part drawn inside
 * another takes the outer part's tokens, so that overrides of them on the outer part reach it too.
 */
export const baseStyles: string = `
.hui-part:where(:not(.hui-part .hui-part)) {
  --hui-surface: oklch(0.995 0.002 250);
  --hui-sunken: oklch(0.972 0.004 250);
  --hui-raised: oklch(1 0 0);
  --hui-border: oklch(0.92 0.006 250);
  --hui-border-strong: oklch(0.85 0.008 250);
  --hui-line: oklch(0.8 0.01 250);
  --hui-text: oklch(0.24 0.02 255);
  --hui-text-muted: oklch(0.47 0.016 255);
  --hui-text-faint: oklch(0.6 0.012 255);
  --hui-accent: oklch(0.5 0.19 265);
  --hui-accent-soft: oklch(0.55 0.19 265 / 0.09);
  --hui-hover: oklch(0.4 0.03 255 / 0.05);
  --hui-danger: oklch(0.52 0.2 25);
  --hui-danger-soft: oklch(0.55 0.2 25 / 0.12);
  --hui-success: oklch(0.52 0.13 155);
  --hui-success-soft: oklch(0.55 0.13 155 / 0.12);
  --hui-warning: oklch(0.55 0.13 70);
  --hui-warning-soft: oklch(0.75 0.14 80 / 0.16);
  --hui-caution: oklch(0.8 0.15 85);
  --hui-on-caution: oklch(0.3 0.05 70);
  --hui-required-border: oklch(0.72 0.12 25);
  --hui-shadow: 0 1px 2px oklch(0.3 0.03 255 / 0.07), 0 10px 28px oklch(0.3 0.03 255 / 0.14);
  --hui-radius: 5px;
  --hui-yaml-key: oklch(0.43 0.13 255);
  --hui-yaml-string: oklch(0.47 0.12 150);
  --hui-yaml-number: oklch(0.52 0.15 50);
  --hui-yaml-literal: oklch(0.47 0.17 305);
  --hui-yaml-interpolation: var(--hui-yaml-literal);
  --hui-on-accent: oklch(1 0 0);
  --hui-check-column: 30px;
  --hui-key-column: 100px;
  --hui-type-column: 70px;
  --hui-action-column: 30px;
  --hui-control-height: 28px;
  --hui-font: -apple-system, BlinkMacSystemFont, "Segoe UI", "Hiragino Sans", "Noto Sans JP", Roboto, sans-serif;
  --hui-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  --hui-dependency-uses: oklch(0.6 0.16 50);
  --hui-dependency-used-by: oklch(0.55 0.1 180);
  --hui-doc: oklch(0.5 0.11 175);
  --hui-doc-soft: oklch(0.55 0.11 175 / 0.1);
  --hui-map-node-width: 120px;
  --hui-map-node-height: 40px;
  --hui-map-gap: 40px;
  --hui-map-row-gap: 14px;
}
.hui-part {
  color-scheme: light;
  box-sizing: border-box;
  min-width: 0;
  min-height: 0;
  color: var(--hui-text);
  font: 13px/1.4 var(--hui-font);
}
.hui-part *, .hui-part *::before, .hui-part *::after { box-sizing: border-box; }
.hui-part button { font: inherit; color: inherit; cursor: pointer; }
.hui-part button:is(:disabled, [aria-disabled="true"]) { cursor: default; }
.hui-part :focus-visible { outline: 2px solid var(--hui-accent); outline-offset: 1px; }
.hui-part-message { margin: 0; padding: 16px 12px; color: var(--hui-text-muted); font-size: 12.5px; }
.hui-part-message[data-tone="danger"] { color: var(--hui-danger); }
.hui-part .hui-placeholder {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px 12px;
  color: var(--hui-danger);
  font-size: 12.5px;
}
.hui-part .hui-placeholder-detail { color: var(--hui-text-muted); font-family: var(--hui-mono); font-size: 11.5px; }
`;
