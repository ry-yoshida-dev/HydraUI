/**
 * Style sheet of the config panel, themed through `--hui-*` custom properties and following the system color scheme.
 */
export const panelStyleSheet: string = `
.hui-panel {
  --hui-surface: oklch(0.995 0.002 250);
  --hui-sunken: oklch(0.972 0.004 250);
  --hui-raised: oklch(1 0 0);
  --hui-border: oklch(0.92 0.006 250);
  --hui-border-strong: oklch(0.85 0.008 250);
  --hui-text: oklch(0.24 0.02 255);
  --hui-text-muted: oklch(0.47 0.016 255);
  --hui-text-faint: oklch(0.62 0.012 255);
  --hui-accent: oklch(0.55 0.19 268);
  --hui-accent-strong: oklch(0.47 0.2 268);
  --hui-accent-soft: oklch(0.55 0.19 268 / 0.1);
  --hui-accent-text: oklch(0.99 0 0);
  --hui-group: oklch(0.5 0.16 300);
  --hui-group-soft: oklch(0.55 0.16 300 / 0.06);
  --hui-pending: oklch(0.68 0.16 60);
  --hui-pending-text: oklch(0.52 0.14 55);
  --hui-pending-soft: oklch(0.8 0.14 75 / 0.16);
  --hui-running: oklch(0.55 0.14 155);
  --hui-running-soft: oklch(0.62 0.15 155 / 0.12);
  --hui-danger: oklch(0.55 0.2 25);
  --hui-danger-soft: oklch(0.57 0.2 25 / 0.1);
  --hui-hover: oklch(0.4 0.03 255 / 0.05);
  --hui-shadow: 0 1px 2px oklch(0.3 0.03 255 / 0.07), 0 10px 28px oklch(0.3 0.03 255 / 0.14);
  --hui-edge: oklch(0.3 0.02 255 / 0.1);
  --hui-radius: 5px;
  --hui-key-column: clamp(110px, 36%, 240px);
  --hui-font: -apple-system, BlinkMacSystemFont, "Segoe UI", "Hiragino Sans", "Noto Sans JP", Roboto, sans-serif;
  --hui-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  color-scheme: light;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--hui-surface);
  color: var(--hui-text);
  accent-color: var(--hui-accent);
  border-radius: 10px;
  box-shadow: 0 0 0 1px var(--hui-edge);
  font: 13px/1.4 var(--hui-font);
  container: hui-panel / inline-size;
}
@media (prefers-color-scheme: dark) {
  .hui-panel {
    --hui-surface: oklch(0.2 0.008 265);
    --hui-sunken: oklch(0.175 0.007 265);
    --hui-raised: oklch(0.235 0.009 265);
    --hui-border: oklch(0.29 0.01 265);
    --hui-border-strong: oklch(0.37 0.012 265);
    --hui-text: oklch(0.93 0.005 265);
    --hui-text-muted: oklch(0.72 0.01 265);
    --hui-text-faint: oklch(0.56 0.012 265);
    --hui-accent: oklch(0.72 0.14 270);
    --hui-accent-strong: oklch(0.8 0.11 270);
    --hui-accent-soft: oklch(0.72 0.14 270 / 0.15);
    --hui-accent-text: oklch(0.18 0.03 270);
    --hui-group: oklch(0.78 0.12 305);
    --hui-group-soft: oklch(0.72 0.12 305 / 0.07);
    --hui-pending: oklch(0.8 0.13 75);
    --hui-pending-text: oklch(0.84 0.12 75);
    --hui-pending-soft: oklch(0.8 0.13 75 / 0.13);
    --hui-running: oklch(0.76 0.13 155);
    --hui-running-soft: oklch(0.75 0.13 155 / 0.13);
    --hui-danger: oklch(0.72 0.15 25);
    --hui-danger-soft: oklch(0.72 0.15 25 / 0.15);
    --hui-hover: oklch(1 0 0 / 0.045);
    --hui-shadow: 0 1px 2px oklch(0 0 0 / 0.3), 0 10px 28px oklch(0 0 0 / 0.45);
    --hui-edge: oklch(1 0 0 / 0.07);
    color-scheme: dark;
  }
}
.hui-panel *, .hui-panel *::before, .hui-panel *::after { box-sizing: border-box; }
.hui-panel button, .hui-panel input, .hui-panel select { font: inherit; color: inherit; }
.hui-panel button { cursor: pointer; white-space: nowrap; }
.hui-panel button:disabled { cursor: default; }
.hui-panel :focus-visible { outline: 2px solid var(--hui-accent); outline-offset: 1px; }
.hui-glyph { width: 16px; height: 16px; display: block; flex: none; }
.hui-grow { flex: 1; min-width: 0; }

/* Header */
.hui-header { flex: none; display: flex; align-items: center; gap: 8px; padding: 8px 10px 8px 12px; border-bottom: 1px solid var(--hui-border); }
.hui-logo { width: 22px; height: 22px; flex: none; display: inline-flex; align-items: center; justify-content: center; border-radius: 6px; background: var(--hui-accent); color: var(--hui-accent-text); }
.hui-logo .hui-glyph { width: 14px; height: 14px; }
.hui-title { margin: 0; font-size: 14px; font-weight: 700; letter-spacing: -0.01em; white-space: nowrap; }
.hui-connection { display: inline-flex; align-items: center; gap: 4px; min-width: 0; padding: 1px 7px 1px 5px; border-radius: 999px; color: var(--hui-text-faint); background: var(--hui-hover); font-size: 11px; white-space: nowrap; overflow: hidden; }
.hui-connection .hui-glyph { width: 12px; height: 12px; }
.hui-connection-text { overflow: hidden; text-overflow: ellipsis; }
.hui-connection[data-state="open"] { color: var(--hui-running); background: var(--hui-running-soft); }
.hui-connection[data-state="connecting"] .hui-glyph { animation: hui-pulse 0.9s ease-in-out infinite alternate; }
.hui-connection[data-state="closed"] { color: var(--hui-danger); background: var(--hui-danger-soft); }
@keyframes hui-pulse { to { opacity: 0.3; } }
.hui-header .hui-segment { height: 20px; padding: 0 7px; font-size: 11px; }
@container hui-panel (max-width: 360px) { .hui-connection-text { display: none; } }

/* Controls */
.hui-panel .hui-input, .hui-panel .hui-select {
  width: 100%;
  min-width: 0;
  height: 26px;
  padding: 0 8px;
  background: var(--hui-raised);
  border: 1px solid var(--hui-border-strong);
  border-radius: var(--hui-radius);
  font-family: var(--hui-mono);
  font-size: 12px;
}
.hui-panel .hui-input:hover, .hui-panel .hui-select:hover { border-color: var(--hui-text-faint); }
.hui-panel .hui-input:focus, .hui-panel .hui-select:focus { border-color: var(--hui-accent); outline: 2px solid var(--hui-accent-soft); outline-offset: 0; }
.hui-panel .hui-input[aria-invalid="true"] { border-color: var(--hui-danger); outline-color: var(--hui-danger-soft); }
.hui-panel .hui-input::placeholder { color: var(--hui-text-faint); }
.hui-panel .hui-input.hui-missing { border-color: var(--hui-danger); border-style: dashed; }
.hui-panel .hui-select {
  appearance: none;
  padding-right: 24px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M4.5 6.5 8 10l3.5-3.5' fill='none' stroke='%23888' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 6px center;
  background-size: 14px;
  text-overflow: ellipsis;
}
.hui-icon-button { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; padding: 0; border: 0; border-radius: var(--hui-radius); background: transparent; color: var(--hui-text-muted); }
.hui-icon-button:hover:not(:disabled) { background: var(--hui-hover); color: var(--hui-text); }
.hui-icon-button:disabled { opacity: 0.3; }
.hui-icon-button.hui-small { width: 22px; height: 22px; }
.hui-icon-button.hui-small .hui-glyph { width: 14px; height: 14px; }
.hui-segments { display: inline-flex; flex: none; min-width: 0; padding: 2px; gap: 2px; border-radius: 6px; background: var(--hui-sunken); border: 1px solid var(--hui-border); }
.hui-panel .hui-segment { display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-width: 0; height: 22px; padding: 0 9px; border: 0; border-radius: 4px; background: transparent; color: var(--hui-text-muted); font-size: 12px; }
.hui-panel .hui-segment:hover { color: var(--hui-text); background: var(--hui-hover); }
.hui-panel .hui-segment[aria-checked="true"] { background: var(--hui-raised); color: var(--hui-text); font-weight: 600; box-shadow: 0 0 0 1px var(--hui-border-strong); }
.hui-row-value .hui-segment { font-family: var(--hui-mono); }
.hui-toggle { position: relative; display: inline-flex; align-items: center; gap: 7px; height: 26px; cursor: pointer; user-select: none; }
.hui-toggle input { position: absolute; opacity: 0; width: 1px; height: 1px; margin: 0; }
.hui-switch { position: relative; width: 28px; height: 16px; flex: none; border-radius: 999px; background: var(--hui-border-strong); transition: background 0.15s; }
.hui-switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 12px; height: 12px; border-radius: 50%; background: oklch(1 0 0); box-shadow: 0 1px 2px oklch(0 0 0 / 0.25); transition: transform 0.15s; }
.hui-toggle input:checked + .hui-switch { background: var(--hui-accent); }
.hui-toggle input:checked + .hui-switch::after { transform: translateX(12px); }
.hui-toggle input:focus-visible + .hui-switch { outline: 2px solid var(--hui-accent); outline-offset: 2px; }
.hui-toggle-text { color: var(--hui-text-muted); font-size: 12px; }
.hui-row-value .hui-toggle-text { font-family: var(--hui-mono); }
.hui-primary, .hui-secondary { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 28px; padding: 0 12px; border-radius: var(--hui-radius); font-size: 12.5px; font-weight: 600; }
.hui-primary { border: 0; background: var(--hui-accent); color: var(--hui-accent-text); }
.hui-primary:hover:not(:disabled) { background: var(--hui-accent-strong); }
.hui-primary:disabled { opacity: 0.4; }
.hui-secondary { border: 1px solid var(--hui-border-strong); background: var(--hui-raised); color: var(--hui-text); }
.hui-secondary:hover:not(:disabled) { background: var(--hui-sunken); }
.hui-secondary:disabled { opacity: 0.45; }
.hui-secondary .hui-glyph { width: 14px; height: 14px; }
.hui-shortcut { font-size: 11px; font-weight: 500; opacity: 0.75; }
.hui-menu-button { display: inline-flex; align-items: center; gap: 2px; height: 22px; padding: 0 5px; border: 0; border-radius: var(--hui-radius); background: transparent; color: var(--hui-text-faint); font-size: 11px; font-variant-numeric: tabular-nums; }
.hui-menu-button:hover, .hui-menu-button[aria-expanded="true"] { background: var(--hui-hover); color: var(--hui-text); }
.hui-menu-button .hui-glyph { width: 13px; height: 13px; }
.hui-menu { position: fixed; z-index: 900; display: flex; flex-direction: column; min-width: 160px; max-width: 360px; max-height: 280px; overflow: auto; padding: 4px; border: 1px solid var(--hui-border); border-radius: 7px; background: var(--hui-raised); box-shadow: var(--hui-shadow); }
.hui-panel .hui-menu-item { padding: 4px 8px; border: 0; border-radius: 4px; background: transparent; text-align: left; font-family: var(--hui-mono); font-size: 12px; overflow: hidden; text-overflow: ellipsis; }
.hui-panel .hui-menu-item:hover, .hui-panel .hui-menu-item:focus { background: var(--hui-accent-soft); outline: none; }

/* Sheet */
.hui-body { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.hui-sheet { flex: 1; min-height: 0; display: flex; flex-direction: column; }
.hui-toolbar { flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; padding: 8px 10px; border-bottom: 1px solid var(--hui-border); }
.hui-search { position: relative; flex: 1 1 180px; display: flex; align-items: center; min-width: 0; color: var(--hui-text-faint); }
.hui-search .hui-glyph { position: absolute; left: 8px; width: 14px; height: 14px; pointer-events: none; }
.hui-panel .hui-search .hui-input { height: 28px; padding-left: 28px; font-family: var(--hui-font); font-size: 12.5px; }
.hui-scope-count { min-width: 16px; padding: 0 4px; border-radius: 999px; background: var(--hui-hover); font-size: 10.5px; font-weight: 600; font-variant-numeric: tabular-nums; text-align: center; }
.hui-scope-count[data-scope="edited"][data-zero="false"] { background: var(--hui-accent-soft); color: var(--hui-accent-strong); }
.hui-scope-count[data-scope="pending"][data-zero="false"] { background: var(--hui-pending-soft); color: var(--hui-pending-text); }
.hui-sheet-body { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr); }
.hui-navigator { display: none; min-height: 0; overflow: auto; padding: 6px 0 16px; border-right: 1px solid var(--hui-border); background: var(--hui-sunken); }
@container hui-panel (min-width: 620px) {
  .hui-sheet-body { grid-template-columns: clamp(150px, 26%, 220px) minmax(0, 1fr); }
  .hui-navigator { display: block; }
}
.hui-navigator ul { margin: 0; padding: 0; list-style: none; }
.hui-panel .hui-nav-entry { display: flex; align-items: baseline; gap: 6px; width: 100%; min-height: 24px; padding: 3px 10px; border: 0; border-left: 2px solid transparent; background: transparent; color: var(--hui-text-muted); font-size: 12px; text-align: left; }
.hui-panel .hui-nav-entry:hover { background: var(--hui-hover); color: var(--hui-text); }
.hui-nav-entry[data-holding="true"] { color: var(--hui-text); }
.hui-panel .hui-nav-entry[aria-current="location"] { border-left-color: var(--hui-accent); background: var(--hui-accent-soft); color: var(--hui-accent-strong); font-weight: 600; }
.hui-nav-key { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.hui-nav-entry[data-edited="true"] .hui-nav-key::after { content: ""; display: inline-block; width: 5px; height: 5px; margin-left: 5px; vertical-align: middle; border-radius: 50%; background: var(--hui-accent); }
.hui-nav-option { margin-left: auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; color: var(--hui-group); font-family: var(--hui-mono); font-size: 11px; font-weight: 400; }
.hui-scroll { min-height: 0; overflow: auto; overscroll-behavior: contain; padding-bottom: 32px; }
.hui-empty { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 40px 16px; color: var(--hui-text-muted); text-align: center; }

/* Sections */
.hui-section-header { position: sticky; top: 0; z-index: 2; display: flex; align-items: center; gap: 8px; min-height: 34px; padding: 6px 8px 6px 14px; background: var(--hui-surface); border-bottom: 1px solid var(--hui-border); }
.hui-section + .hui-section .hui-section-header { border-top: 1px solid var(--hui-border); }
.hui-breadcrumb { display: flex; align-items: baseline; min-width: 0; overflow: hidden; white-space: nowrap; }
.hui-crumb { display: inline-flex; align-items: baseline; flex: 0 1 auto; min-width: 0; color: var(--hui-text-faint); font-size: 12px; }
.hui-panel .hui-crumb-link { min-width: 0; padding: 0; border: 0; background: transparent; color: inherit; overflow: hidden; text-overflow: ellipsis; }
.hui-panel .hui-crumb-link:hover { color: var(--hui-accent-strong); text-decoration: underline; }
.hui-crumb-separator { padding: 0 4px; }
.hui-section-title { flex: none; margin: 0; font-size: 13px; font-weight: 650; }
.hui-target { display: inline-flex; align-items: center; gap: 4px; flex: 0 1 auto; min-width: 0; padding: 1px 6px; border-radius: 4px; background: var(--hui-sunken); color: var(--hui-text-muted); font-family: var(--hui-mono); font-size: 11px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hui-partial { color: var(--hui-text-faint); font-family: var(--hui-font); font-style: italic; }
.hui-edit-count { flex: none; color: var(--hui-accent-strong); font-size: 11px; }
.hui-rows { padding: 4px 0 10px; }

/* Rows */
.hui-row {
  position: relative;
  display: grid;
  grid-template-columns: var(--hui-key-column) minmax(0, 1fr) auto;
  column-gap: 10px;
  align-items: start;
  min-height: 32px;
  padding: 3px 6px 3px 14px;
}
.hui-row:hover { background: var(--hui-hover); }
.hui-row::before { content: ""; position: absolute; left: 5px; top: 6px; bottom: 6px; width: 3px; border-radius: 2px; }
.hui-row[data-edited="true"]::before { background: var(--hui-accent); }
.hui-row[data-pending="true"]::before { background: var(--hui-pending); }
.hui-row-key { display: flex; align-items: center; gap: 6px; min-width: 0; min-height: 26px; font-family: var(--hui-mono); font-size: 12px; color: var(--hui-text); }
.hui-key-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hui-row[data-edited="true"] .hui-key-text { font-weight: 650; }
.hui-required { flex: none; padding: 0 5px; border-radius: 3px; background: var(--hui-danger-soft); color: var(--hui-danger); font-family: var(--hui-font); font-size: 10.5px; font-weight: 600; }
.hui-row-value { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 8px; min-width: 0; min-height: 26px; }
.hui-row-value > .hui-input, .hui-row-value > .hui-select, .hui-row-value > .hui-interpolation { flex: 1 1 100%; }
.hui-row-value > .hui-segments { max-width: 100%; }
.hui-row-actions { display: flex; align-items: center; min-height: 26px; }
.hui-row-note { flex: 1 1 100%; display: flex; align-items: center; gap: 4px; min-width: 0; color: var(--hui-pending-text); font-family: var(--hui-mono); font-size: 11px; overflow-wrap: anywhere; }
.hui-row-note.hui-error { color: var(--hui-danger); font-family: var(--hui-font); }
.hui-row-note .hui-glyph { width: 13px; height: 13px; }
.hui-caption.hui-error { flex: 1 1 100%; color: var(--hui-danger); font-size: 11px; }
.hui-group-row { background: var(--hui-group-soft); }
.hui-group-row .hui-row-key { color: var(--hui-group); }
.hui-group-row .hui-row-key .hui-glyph { width: 14px; height: 14px; }
.hui-panel .hui-group-select { font-weight: 600; color: var(--hui-group); }
.hui-panel .hui-group-select[data-unused="true"] { color: var(--hui-text-faint); font-weight: 400; border-style: dashed; }
.hui-panel .hui-group-select[data-edited="true"] { border-color: var(--hui-accent); }
.hui-panel .hui-group-select[data-pending="true"] { border-color: var(--hui-pending); box-shadow: 0 0 0 1px var(--hui-pending); }
.hui-section-group { display: inline-flex; align-items: center; gap: 4px; flex: 0 1 auto; min-width: 0; color: var(--hui-group); }
.hui-section-group .hui-glyph { width: 14px; height: 14px; }
.hui-panel .hui-section-group .hui-select { width: auto; max-width: 100%; height: 24px; }
.hui-group-row + .hui-row:not(.hui-group-row) { margin-top: 2px; }

/* Interpolations */
.hui-interpolation { display: flex; align-items: center; gap: 8px; min-width: 0; min-height: 26px; padding: 0 0 0 8px; border: 1px dashed var(--hui-border-strong); border-radius: var(--hui-radius); font-family: var(--hui-mono); font-size: 12px; }
.hui-interpolation-expression { flex: 0 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--hui-text-muted); }
.hui-interpolation-value { flex: 0 0 auto; margin-left: auto; max-width: 50%; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--hui-text); text-align: right; }
.hui-interpolation-value::before { content: "= "; color: var(--hui-text-faint); }
.hui-panel .hui-reference { padding: 0; border: 0; background: transparent; color: var(--hui-accent-strong); font-family: inherit; font-size: inherit; text-decoration: underline; text-decoration-color: var(--hui-accent-soft); text-underline-offset: 2px; }
.hui-panel .hui-reference:hover:not(:disabled) { text-decoration-color: currentColor; }
.hui-panel .hui-reference:disabled { color: var(--hui-danger); text-decoration: line-through; }
.hui-resolver-name { color: var(--hui-group); }

/* Apply bar */
.hui-apply-bar { flex: none; display: flex; flex-direction: column; gap: 8px; padding: 8px 10px 10px; border-top: 1px solid var(--hui-border); background: var(--hui-surface); }
.hui-command { display: flex; align-items: center; gap: 4px; min-width: 0; padding: 0 2px 0 8px; border-radius: var(--hui-radius); background: var(--hui-sunken); border: 1px solid var(--hui-border); }
.hui-command-text { flex: 1; min-width: 0; padding: 5px 0; overflow-x: auto; white-space: nowrap; font-family: var(--hui-mono); font-size: 11.5px; color: var(--hui-text-muted); scrollbar-width: thin; }
.hui-prompt { color: var(--hui-text-faint); user-select: none; }
.hui-override { color: var(--hui-text); }
.hui-override[data-operation="add"] { color: var(--hui-running); }
.hui-override[data-operation="delete"] { color: var(--hui-danger); }
.hui-override[data-operation="forceAdd"] { color: var(--hui-group); }
.hui-apply-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end; gap: 8px; }
.hui-status { flex: 1 1 160px; display: flex; align-items: center; gap: 6px; min-width: 0; color: var(--hui-text-muted); font-size: 12px; }
.hui-status .hui-glyph { width: 14px; height: 14px; }
.hui-status-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hui-panel .hui-status-link { min-width: 0; padding: 0; border: 0; background: transparent; color: var(--hui-pending-text); font-weight: 600; text-decoration: underline; text-underline-offset: 2px; overflow: hidden; text-overflow: ellipsis; }
.hui-status[data-tone="error"] { color: var(--hui-danger); }
.hui-status[data-tone="warning"] { color: var(--hui-pending-text); }
.hui-status[data-tone="success"] { color: var(--hui-running); }

/* Feedback */
.hui-spinner { width: 12px; height: 12px; flex: none; border-radius: 50%; border: 2px solid var(--hui-border-strong); border-top-color: var(--hui-accent); animation: hui-spin 0.8s linear infinite; }
@keyframes hui-spin { to { transform: rotate(360deg); } }
.hui-placeholder { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 24px; text-align: center; color: var(--hui-text-muted); }
.hui-placeholder .hui-spinner { width: 20px; height: 20px; border-width: 3px; }
.hui-placeholder > .hui-glyph { width: 24px; height: 24px; color: var(--hui-danger); }
.hui-placeholder-detail { font-size: 12px; color: var(--hui-text-faint); overflow-wrap: anywhere; }
.hui-flash { animation: hui-flash 1.6s ease-out; }
@keyframes hui-flash {
  0%, 30% { background-color: var(--hui-accent-soft); box-shadow: inset 0 0 0 1px var(--hui-accent); }
  100% { box-shadow: inset 0 0 0 1px transparent; }
}
.hui-tooltip { position: fixed; z-index: 1000; max-width: 320px; padding: 4px 8px; border: 1px solid var(--hui-border); border-radius: var(--hui-radius); background: var(--hui-raised); box-shadow: var(--hui-shadow); color: var(--hui-text); font-size: 11px; line-height: 1.4; white-space: pre-line; overflow-wrap: anywhere; pointer-events: none; }
@media (prefers-reduced-motion: reduce) {
  .hui-panel *, .hui-panel *::before, .hui-panel *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
`;
