/**
 * Style sheet of the config explorer and its parts, each usable on its own: every part's root carries `hui-part`, which
 * holds the `--hui-*` theme tokens of its light scheme. Override the tokens on a part to restyle it.
 */
export const partStyleSheet: string = `
.hui-part {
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
.hui-part .hui-placeholder { display: flex; flex-direction: column; gap: 4px; padding: 16px 12px; color: var(--hui-danger); font-size: 12.5px; }
.hui-part .hui-placeholder-detail { color: var(--hui-text-muted); font-family: var(--hui-mono); font-size: 11.5px; }

.hui-explorer, .hui-file-view, .hui-file-editor { display: flex; flex-direction: column; overflow: hidden; background: var(--hui-surface); }
.hui-explorer-header { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 8px; min-height: 40px; padding: 6px 10px; border-bottom: 1px solid var(--hui-border); }
.hui-explorer-outline { flex: 0 1 auto; max-height: 55%; min-height: 72px; overflow: auto; background: var(--hui-sunken); border-bottom: 1px solid var(--hui-border); }
.hui-explorer-file { flex: 1 1 0; min-height: 0; }
.hui-segments { display: inline-flex; flex: none; padding: 2px; gap: 2px; border-radius: 6px; background: var(--hui-sunken); border: 1px solid var(--hui-border); }
.hui-part .hui-segment { display: inline-flex; align-items: center; height: 24px; padding: 0 10px; border: 0; border-radius: 4px; background: transparent; color: var(--hui-text-muted); font-size: 12px; }
.hui-part .hui-segment:hover:not([aria-disabled="true"]) { color: var(--hui-text); background: var(--hui-hover); }
.hui-part .hui-segment[aria-disabled="true"] { opacity: 0.45; cursor: not-allowed; }
.hui-part .hui-segment[aria-checked="true"] { background: var(--hui-raised); color: var(--hui-text); font-weight: 600; box-shadow: 0 0 0 1px var(--hui-border-strong); }
.hui-header-tools { display: inline-flex; align-items: center; gap: 10px; }
.hui-header-divider { flex: none; width: 1px; height: 16px; background: var(--hui-border-strong); }
.hui-undo { display: inline-flex; align-items: center; gap: 2px; }
.hui-split { display: inline-flex; border-radius: var(--hui-radius); }
.hui-split:hover:not([data-disabled]) { background: var(--hui-hover); }
.hui-part .hui-split .hui-icon-button { border-radius: var(--hui-radius) 0 0 var(--hui-radius); }
.hui-part .hui-split:hover:not([data-disabled]) .hui-icon-button { background: transparent; color: var(--hui-text); }
.hui-part .hui-split .hui-icon-button:hover:not(:disabled, [aria-disabled="true"]) { background: var(--hui-hover); }
.hui-part .hui-split-arrow { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 16px; height: var(--hui-control-height); padding: 0; border: 0; border-radius: 0 var(--hui-radius) var(--hui-radius) 0; background: transparent; color: var(--hui-text-muted); }
.hui-part .hui-split-arrow .hui-glyph { width: 10px; height: 10px; }
.hui-part .hui-split:hover:not([data-disabled]) .hui-split-arrow { box-shadow: inset 1px 0 0 var(--hui-border-strong); color: var(--hui-text); }
.hui-part .hui-split-arrow:hover:not(:disabled, [aria-disabled="true"]), .hui-part .hui-split-arrow[aria-expanded="true"] { background: var(--hui-hover); }
.hui-part .hui-split-arrow:is(:disabled, [aria-disabled="true"]) { opacity: 0.35; }
.hui-part .hui-history-menu { width: 280px; max-width: calc(100vw - 16px); }
.hui-part .hui-history-menu .hui-history-item { flex: none; display: flex; flex-direction: column; align-items: stretch; gap: 1px; padding: 5px 8px; }
.hui-part .hui-history-menu .hui-history-item:hover, .hui-part .hui-history-menu .hui-history-item:focus { background: transparent; }
.hui-part .hui-history-menu .hui-history-item:focus { outline: 2px solid var(--hui-accent); outline-offset: -2px; }
.hui-part .hui-history-menu .hui-history-item[data-marked] { background: var(--hui-accent-soft); }
.hui-history-change { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 11.5px var(--hui-mono); }
.hui-history-file { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--hui-text-faint); font-size: 11px; }
.hui-history-count { flex: none; margin-top: 4px; padding: 6px 8px 4px; border-top: 1px solid var(--hui-border); color: var(--hui-text-muted); font-size: 11.5px; text-align: center; }
.hui-connection-dot { flex: none; width: 8px; height: 8px; border-radius: 50%; background: var(--hui-success); box-shadow: 0 0 0 3px var(--hui-success-soft); }
.hui-connection-dot[data-state="connecting"] { background: var(--hui-warning); box-shadow: 0 0 0 3px var(--hui-warning-soft); }
.hui-connection-dot[data-state="closed"] { background: var(--hui-danger); box-shadow: 0 0 0 3px var(--hui-danger-soft); }
.hui-filter { flex: 1; min-width: 0; display: flex; align-items: center; gap: 6px; height: var(--hui-control-height); padding: 0 8px; border: 1px solid var(--hui-border-strong); border-radius: 6px; background: var(--hui-raised); color: var(--hui-text-faint); }
.hui-filter:focus-within { border-color: var(--hui-accent); box-shadow: 0 0 0 3px var(--hui-accent-soft); }
.hui-filter .hui-glyph { flex: none; width: 14px; height: 14px; }
.hui-filter input { flex: 1; min-width: 0; border: 0; background: transparent; color: var(--hui-text); font: 12.5px var(--hui-font); outline: none; }
.hui-notice { flex: none; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; margin: 0; padding: 8px 12px; border-bottom: 1px solid var(--hui-border); font-size: 12px; }
.hui-notice[data-tone="danger"] { background: var(--hui-danger-soft); }
.hui-notice[data-tone="warning"] { background: var(--hui-warning-soft); }
.hui-notice-message { display: flex; align-items: flex-start; gap: 6px; }
.hui-notice-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.hui-notice[data-tone="danger"] .hui-notice-message .hui-glyph { color: var(--hui-danger); }
.hui-part .hui-notice-message .hui-glyph { width: 14px; height: 14px; margin-top: 1px; }
.hui-notice[data-tone="warning"] .hui-notice-message .hui-glyph { color: var(--hui-warning); }
.hui-diff { align-self: stretch; padding: 4px 0; border-radius: 4px; background: var(--hui-raised); font: 11.5px/1.5 var(--hui-mono); overflow-x: auto; }
.hui-diff-line { padding: 0 8px; white-space: pre; }
.hui-diff-line[data-kind="removed"] { background: var(--hui-danger-soft); }
.hui-diff-line[data-kind="added"] { background: var(--hui-success-soft); }
.hui-diff-sign { display: inline-block; width: 1.2em; color: var(--hui-text-muted); }
.hui-diff-more { padding: 0 8px; color: var(--hui-text-muted); font-family: var(--hui-font); }
.hui-part mark.hui-match { background: var(--hui-warning-soft); color: inherit; border-radius: 2px; }
.hui-map-node[data-filtered-out="true"] { opacity: 0.35; }

.hui-usage { flex: none; width: 7px; height: 7px; border-radius: 50%; border: 1.5px solid var(--hui-accent); background: var(--hui-accent); }
.hui-usage[data-in-use="false"] { border-color: var(--hui-text-faint); background: transparent; }

.hui-structure-map { display: flex; flex-direction: column; height: 320px; overflow: hidden; }
.hui-explorer-map { height: 45%; max-height: none; overflow: hidden; }
.hui-explorer-map > .hui-structure-map { height: 100%; }
.hui-map-toolbar { flex: none; display: flex; align-items: center; gap: 2px; padding: 4px 8px 4px 6px; border-bottom: 1px solid var(--hui-border); background: var(--hui-surface); }
.hui-map-zoom { min-width: 38px; color: var(--hui-text-muted); font-size: 11px; font-variant-numeric: tabular-nums; text-align: center; }
.hui-map-toolbar-end { display: flex; margin-left: auto; font-size: 12px; }
.hui-part .hui-toggle[data-disabled="true"] { opacity: 0.45; cursor: default; }
.hui-map-viewport { position: relative; flex: 1 1 auto; min-height: 0; overflow: hidden; cursor: grab; touch-action: none; user-select: none; }
.hui-map-viewport[data-dragging="true"] { cursor: grabbing; }
.hui-part .hui-map-viewport:focus-visible { outline-offset: -2px; }
.hui-map-canvas { position: absolute; left: 0; top: 0; padding: 16px 24px 24px 64px; transform-origin: 0 0; }
.hui-map-links { position: absolute; left: 0; top: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.hui-map-link { fill: none; stroke: var(--hui-line); stroke-width: 1.25; stroke-dasharray: 4 4; stroke-linecap: round; }
.hui-map-link[data-kind="uses"] { stroke: var(--hui-dependency-uses); stroke-width: 2; stroke-dasharray: none; }
.hui-map-link[data-kind="usedBy"] { stroke: var(--hui-dependency-used-by); stroke-width: 2; stroke-dasharray: none; }
.hui-map-arrow { fill: var(--hui-line); }
.hui-map-arrow[data-kind="uses"] { fill: var(--hui-dependency-uses); }
.hui-map-arrow[data-kind="usedBy"] { fill: var(--hui-dependency-used-by); }
.hui-map-tree { position: relative; display: inline-flex; flex-direction: column; align-items: flex-start; }
.hui-map-branch { display: flex; align-items: flex-start; }
.hui-map-node { display: flex; flex-direction: column; justify-content: center; flex: none; width: var(--hui-map-node-width); height: var(--hui-map-node-height); padding: 0 7px; border: 1px solid var(--hui-border-strong); border-radius: 7px; background: var(--hui-raised); text-align: left; line-height: 15px; }
.hui-map-node:hover:not([aria-disabled="true"]) { border-color: var(--hui-accent); }
.hui-map-node[aria-current="true"] { border-color: var(--hui-accent); box-shadow: inset 0 0 0 1px var(--hui-accent); background: var(--hui-accent-soft); }
.hui-map-node[data-file="false"] { background: var(--hui-sunken); border-style: dashed; }
.hui-map-node[data-dependency="uses"] { border-color: var(--hui-dependency-uses); box-shadow: inset 0 0 0 1px var(--hui-dependency-uses); }
.hui-map-node[data-dependency="usedBy"] { border-color: var(--hui-dependency-used-by); box-shadow: inset 0 0 0 1px var(--hui-dependency-used-by); }
.hui-map-folder { overflow: hidden; color: var(--hui-text-muted); font-size: 10.5px; white-space: nowrap; text-overflow: ellipsis; }
.hui-map-node[aria-current="true"] .hui-map-folder { color: var(--hui-accent); }
.hui-map-name { overflow: hidden; font-size: 11.5px; font-weight: 600; white-space: nowrap; text-overflow: ellipsis; }
.hui-map-node[data-file="false"] .hui-map-name { color: var(--hui-text-muted); font-weight: 500; }
.hui-map-children { position: relative; display: flex; flex-direction: column; margin-left: var(--hui-map-gap); }
.hui-map-children::before { content: ""; position: absolute; left: calc(var(--hui-map-gap) * -1); top: calc(var(--hui-map-node-height) / 2); width: calc(var(--hui-map-gap) / 2); border-top: 1px solid var(--hui-line); }
.hui-map-child { position: relative; padding-bottom: var(--hui-map-row-gap); }
.hui-map-child:last-child { padding-bottom: 0; }
.hui-map-child::before { content: ""; position: absolute; left: calc(var(--hui-map-gap) / -2); top: calc(var(--hui-map-node-height) / 2); width: calc(var(--hui-map-gap) / 2); border-top: 1px solid var(--hui-line); }
.hui-map-child::after { content: ""; position: absolute; left: calc(var(--hui-map-gap) / -2); top: 0; bottom: 0; border-left: 1px solid var(--hui-line); }
.hui-map-child:first-child::after { top: calc(var(--hui-map-node-height) / 2); }
.hui-map-child:last-child::after { bottom: auto; height: calc(var(--hui-map-node-height) / 2); }
.hui-map-child:only-child::after { display: none; }
.hui-map-top { margin-top: var(--hui-map-row-gap); }
.hui-map-top::before { top: calc(var(--hui-map-row-gap) * -1); width: 0; height: var(--hui-map-row-gap); left: calc(var(--hui-map-gap) / -2); border-top: 0; border-left: 1px solid var(--hui-line); }
.hui-map-top > .hui-map-child:first-child::after { top: 0; }
.hui-map-top > .hui-map-child:only-child::after { display: block; top: 0; bottom: auto; height: calc(var(--hui-map-node-height) / 2); }

.hui-file-tree { padding: 6px 0 8px; overflow: auto; }
.hui-file-tree ul { margin: 0; padding: 0; list-style: none; }
.hui-tree-row { display: flex; align-items: center; width: 100%; height: 26px; padding: 0 10px; border: 0; background: transparent; text-align: left; white-space: nowrap; }
.hui-tree-row:hover:not([aria-disabled="true"]) { background: var(--hui-hover); }
.hui-tree-row[aria-current="true"] { background: var(--hui-accent-soft); }
.hui-tree-guide { flex: none; align-self: stretch; width: 14px; margin-left: 3px; border-left: 1px solid var(--hui-border); }
.hui-tree-marker { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 16px; margin-right: 4px; color: var(--hui-text-faint); }
.hui-part .hui-tree-marker .hui-glyph { width: 10px; height: 10px; transition: transform 120ms ease; }
.hui-tree-row[aria-expanded="false"] .hui-tree-marker .hui-glyph { transform: rotate(-90deg); }
.hui-tree-name { overflow: hidden; text-overflow: ellipsis; font-size: 12.5px; }
.hui-tree-row[data-kind="directory"] .hui-tree-name { font-weight: 600; }
.hui-tree-row[data-in-use="false"] .hui-tree-name { color: var(--hui-text-faint); }

.hui-file-header { flex: none; display: flex; align-items: center; gap: 8px; min-width: 0; padding: 8px 12px 6px; }
.hui-file-path { overflow: hidden; font-family: var(--hui-mono); font-size: 12px; white-space: nowrap; text-overflow: ellipsis; }
.hui-file-folder { color: var(--hui-text-muted); }
.hui-file-name { font-weight: 700; }
.hui-file-badge { flex: none; padding: 1px 6px; border: 1px solid var(--hui-border-strong); border-radius: 4px; color: var(--hui-text-muted); font-size: 10.5px; }
.hui-file-body { flex: 1 1 auto; min-height: 0; overflow: auto; padding-bottom: 8px; }
.hui-yaml { margin: 0; padding: 0; font: 12px/20px var(--hui-mono); }
.hui-yaml-line { display: flex; min-width: max-content; padding-right: 12px; }
.hui-yaml-number { flex: none; width: 36px; padding-right: 10px; color: var(--hui-text-faint); text-align: right; user-select: none; }
.hui-yaml-guide { flex: none; width: 16px; border-left: 1px solid var(--hui-border); }
.hui-yaml-text { white-space: pre; }
.hui-yaml-key { color: var(--hui-yaml-key); }
.hui-yaml-punctuation { color: var(--hui-text-muted); }
.hui-yaml-string { color: var(--hui-yaml-string); }
.hui-yaml-number-value { color: var(--hui-yaml-number); }
.hui-yaml-literal { color: var(--hui-yaml-literal); }
.hui-yaml-interpolation { color: var(--hui-yaml-interpolation); }
.hui-yaml-missing { color: var(--hui-danger); font-weight: 600; }
.hui-yaml-comment { color: var(--hui-text-faint); font-style: italic; }

.hui-part .hui-glyph { width: 16px; height: 16px; display: block; flex: none; }
.hui-part :is(.hui-icon-button.hui-small, .hui-button, .hui-link-button, .hui-menu-button, .hui-mapping-chevron, .hui-select-wrap) .hui-glyph { width: 14px; height: 14px; }
.hui-part .hui-icon-button { flex: none; display: inline-flex; align-items: center; justify-content: center; width: var(--hui-control-height); height: var(--hui-control-height); padding: 0; border: 0; border-radius: var(--hui-radius); background: transparent; color: var(--hui-text-muted); }
.hui-part .hui-icon-button:hover:not(:disabled, [aria-disabled="true"]) { background: var(--hui-hover); color: var(--hui-text); }
.hui-part .hui-icon-button:is(:disabled, [aria-disabled="true"]) { opacity: 0.35; }
.hui-part .hui-icon-button.hui-small { width: 24px; height: 24px; }
.hui-part .hui-toggle { position: relative; display: inline-flex; align-items: center; gap: 8px; height: var(--hui-control-height); cursor: pointer; user-select: none; }
.hui-part .hui-toggle input { position: absolute; opacity: 0; width: 1px; height: 1px; margin: 0; }
.hui-part .hui-switch { position: relative; width: 28px; height: 16px; flex: none; border-radius: 999px; background: var(--hui-border-strong); transition: background 0.15s; }
.hui-part .hui-switch::after { content: ""; position: absolute; top: 2px; left: 2px; width: 12px; height: 12px; border-radius: 50%; background: var(--hui-on-accent); box-shadow: 0 1px 2px oklch(0 0 0 / 0.25); transition: transform 0.15s; }
.hui-part .hui-toggle input:checked + .hui-switch { background: var(--hui-accent); }
.hui-part .hui-toggle input:checked + .hui-switch::after { transform: translateX(12px); }
.hui-part .hui-toggle input:focus-visible + .hui-switch { outline: 2px solid var(--hui-accent); outline-offset: 2px; }
.hui-part .hui-toggle-text { color: var(--hui-text-muted); font: 11.5px var(--hui-mono); }
.hui-part .hui-menu { position: fixed; z-index: 900; display: flex; flex-direction: column; min-width: 180px; max-width: 320px; max-height: 280px; overflow: auto; padding: 4px; border: 1px solid var(--hui-border); border-radius: 8px; background: var(--hui-raised); box-shadow: var(--hui-shadow); }
.hui-part .hui-menu-item { padding: 6px 10px; border: 0; border-radius: 5px; background: transparent; text-align: left; font-size: 12.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.hui-part .hui-menu-item:hover, .hui-part .hui-menu-item:focus { background: var(--hui-accent-soft); }
.hui-part .hui-menu-item:focus { outline: 2px solid var(--hui-accent); outline-offset: -2px; }
.hui-part .hui-menu-heading { padding: 4px 10px 4px; color: var(--hui-text-faint); font-size: 11px; }
.hui-part .hui-menu-item-detailed { display: flex; align-items: center; justify-content: space-between; gap: 14px; }
.hui-menu-item-detail { min-width: 0; overflow: hidden; color: var(--hui-text-faint); font: 11px var(--hui-mono); text-overflow: ellipsis; }
.hui-part .hui-menu-item[aria-disabled="true"] { color: var(--hui-text-faint); cursor: default; }
.hui-part .hui-menu-item[aria-disabled="true"]:hover { background: transparent; }
.hui-part .hui-menu-item[aria-disabled="true"] .hui-menu-item-detail { font-family: var(--hui-font); }
.hui-part .hui-menu-item[aria-current="true"] { color: var(--hui-text); font-weight: 600; }
.hui-part .hui-menu-item[aria-current="true"] .hui-menu-item-detail { font-weight: 400; }
.hui-part .hui-popover { position: fixed; z-index: 900; display: flex; flex-direction: column; gap: 8px; width: 260px; max-width: calc(100vw - 16px); padding: 10px 12px; border: 1px solid var(--hui-border); border-radius: 8px; background: var(--hui-raised); box-shadow: var(--hui-shadow); font-size: 12px; }
.hui-popover-place + .hui-popover-place { padding-top: 8px; border-top: 1px solid var(--hui-border); }
.hui-popover-heading { margin: 0 0 4px; color: var(--hui-text-muted); font: 600 11.5px var(--hui-mono); overflow-wrap: anywhere; }
.hui-popover-facts { display: flex; flex-direction: column; gap: 6px; margin: 0; }
.hui-popover-facts dt { color: var(--hui-text-faint); font-size: 11px; }
.hui-popover-facts dd { margin: 0; font: 12px var(--hui-mono); overflow-wrap: anywhere; }
.hui-popover-facts dd.hui-popover-prose { font: 12px/1.45 var(--hui-font); }
.hui-part .hui-popover-file { font: 12px var(--hui-mono); text-align: left; overflow-wrap: anywhere; }
.hui-glyph-mark { stroke: var(--hui-glyph-mark, var(--hui-on-accent)); }
.hui-final-mark[data-tone="warning"] { --hui-mark-color: var(--hui-caution); --hui-glyph-mark: var(--hui-on-caution); }
.hui-final-mark[data-tone="danger"] { --hui-mark-color: var(--hui-danger); --hui-glyph-mark: var(--hui-on-accent); }
.hui-final-mark[data-tone="neutral"] { --hui-mark-color: var(--hui-text-muted); }
.hui-part .hui-icon-button.hui-final-mark, .hui-part .hui-icon-button.hui-final-mark:hover:not(:disabled, [aria-disabled="true"]) { color: var(--hui-mark-color); }
.hui-part .hui-icon-button.hui-final-mark[aria-expanded="true"] { background: var(--hui-hover); }
.hui-part .hui-final-mark .hui-glyph { width: 15px; height: 15px; }
.hui-part .hui-tooltip { position: fixed; z-index: 1000; max-width: 280px; padding: 4px 8px; border: 1px solid var(--hui-border); border-radius: var(--hui-radius); background: var(--hui-raised); box-shadow: var(--hui-shadow); color: var(--hui-text); font-size: 11px; line-height: 1.4; white-space: pre-line; overflow-wrap: anywhere; pointer-events: none; }
.hui-part .hui-button { display: inline-flex; align-items: center; gap: 6px; height: var(--hui-control-height); padding: 0 12px; border: 1px solid var(--hui-border-strong); border-radius: 6px; background: var(--hui-raised); font-size: 12px; font-weight: 500; white-space: nowrap; }
.hui-part .hui-button:hover:not(:disabled, [aria-disabled="true"]) { border-color: var(--hui-text-faint); }
.hui-part .hui-button:is(:disabled, [aria-disabled="true"]) { opacity: 0.45; }
.hui-part .hui-button:is(.hui-primary, .hui-danger) { border-color: transparent; background: var(--hui-accent); color: var(--hui-on-accent); font-weight: 600; }
.hui-part .hui-button.hui-danger { background: var(--hui-danger); }
.hui-part .hui-link-button { display: inline-flex; align-items: center; gap: 4px; padding: 0; border: 0; background: none; color: var(--hui-accent); font-weight: 500; text-decoration: underline; text-underline-offset: 2px; }

.hui-editor-header { flex: none; padding: 6px 8px 6px 4px; border-bottom: 1px solid var(--hui-border); }
.hui-editor-title-row { display: flex; align-items: center; gap: 2px; min-height: 30px; min-width: 0; }
.hui-editor-title { min-width: 0; padding: 0 4px; overflow: hidden; font-size: 14px; font-weight: 600; white-space: nowrap; text-overflow: ellipsis; }
.hui-file-editor .hui-menu-button { display: inline-flex; align-items: center; gap: 2px; min-width: 0; height: var(--hui-control-height); padding: 0 6px 0 0; border: 0; border-radius: var(--hui-radius); background: transparent; color: var(--hui-text); }
.hui-file-editor .hui-menu-button:hover, .hui-file-editor .hui-menu-button[aria-expanded="true"] { background: var(--hui-hover); }
.hui-file-editor .hui-menu-button .hui-glyph { color: var(--hui-text-muted); }
.hui-editor-spacer { flex: 1 1 auto; }
.hui-save-status { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 20px; height: var(--hui-control-height); color: var(--hui-text-faint); }
.hui-part .hui-save-status .hui-glyph { width: 13px; height: 13px; }
.hui-save-status[data-state="saved"] { color: var(--hui-success); }
.hui-save-status[data-state="failed"] { color: var(--hui-danger); }
.hui-save-status[data-state="saving"] .hui-glyph { animation: hui-spin 0.9s linear infinite; }
@keyframes hui-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .hui-save-status[data-state="saving"] .hui-glyph { animation: none; } }
.hui-file-editor .hui-file-badge { margin-left: 6px; }
.hui-editor-path { min-width: 0; padding: 0 8px; overflow: hidden; color: var(--hui-text-faint); font: 11px/16px var(--hui-mono); white-space: nowrap; text-overflow: ellipsis; }
.hui-editor-body { flex: 1 1 auto; min-height: 0; overflow: auto; padding-bottom: 8px; }
.hui-editor-note { margin: 0; padding: 8px 12px; color: var(--hui-text-faint); font-size: 11.5px; }

.hui-entries { padding-top: 4px; }
.hui-entry, .hui-add-form, .hui-entry-columns { display: grid; grid-template-columns: var(--hui-check-column) var(--hui-key-column) var(--hui-type-column) minmax(0, 1fr) var(--hui-action-column); }
.hui-entry-columns { padding: 6px 0 0; color: var(--hui-text-faint); font-size: 11px; }
.hui-entry-columns > span:nth-child(1) { grid-column: 2; }
.hui-entry-columns > span:nth-child(2) { grid-column: 3; padding-left: 6px; }
.hui-entry-columns > span:nth-child(3) { grid-column: 4; }
.hui-entry { align-items: center; min-height: 38px; padding: 4px 0; }
.hui-entry:hover { background: var(--hui-hover); }
.hui-entry-check { justify-self: center; width: 14px; height: 14px; margin: 0; accent-color: var(--hui-accent); cursor: pointer; }
.hui-entry-check[aria-disabled="true"] { opacity: 0.45; cursor: not-allowed; }
.hui-entry-key { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 6px; min-width: 0; padding-right: 10px; }
.hui-entry-name { max-width: 100%; overflow: hidden; font-size: 12.5px; white-space: nowrap; text-overflow: ellipsis; }
.hui-entry-comment { flex-basis: 100%; color: var(--hui-text-faint); font-size: 11px; line-height: 1.35; overflow-wrap: anywhere; }
.hui-entry-value { grid-column: 4; min-width: 0; }
.hui-entry-type { grid-column: 3; min-width: 0; padding-right: 4px; }
.hui-entry-mark { grid-column: 5; display: flex; justify-content: center; }
.hui-part .hui-type-button { display: flex; align-items: center; justify-content: space-between; gap: 1px; width: 100%; height: var(--hui-control-height); padding: 0 2px 0 5px; border: 1px solid transparent; border-radius: var(--hui-radius); background: transparent; color: var(--hui-text-muted); font-size: 11.5px; white-space: nowrap; }
.hui-part .hui-type-button:hover:not([aria-disabled="true"]), .hui-part .hui-type-button[aria-expanded="true"] { border-color: var(--hui-border-strong); background: var(--hui-raised); color: var(--hui-text); }
.hui-part .hui-type-button[aria-disabled="true"] { color: var(--hui-text-faint); cursor: default; }
.hui-type-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.hui-type-name[data-type="null"] { color: var(--hui-text-faint); }
.hui-part .hui-type-button .hui-glyph { flex: none; width: 10px; height: 10px; opacity: 0.6; }
.hui-entry-input, .hui-entry-select, .hui-chips { border: 1px solid var(--hui-border-strong); border-radius: var(--hui-radius); background: var(--hui-raised); color: var(--hui-text); }
.hui-entry-input, .hui-entry-select { width: 100%; height: var(--hui-control-height); font: 12.5px var(--hui-font); outline: none; }
.hui-entry-input:focus, .hui-entry-select:focus, .hui-chips:focus-within { border-color: var(--hui-accent); box-shadow: 0 0 0 3px var(--hui-accent-soft); }
.hui-entry-input { padding: 0 8px; }
.hui-entry-input:hover:not(:disabled) { border-color: var(--hui-text-faint); }
.hui-entry-input:disabled { background: var(--hui-sunken); color: var(--hui-text-faint); }
.hui-entry-input::placeholder { color: var(--hui-text-faint); }
.hui-entry-input.hui-numeric, .hui-entry-input.hui-interpolation { font: 12px var(--hui-mono); font-variant-numeric: tabular-nums; }
.hui-entry-input.hui-interpolation { color: var(--hui-yaml-interpolation); }
.hui-entry-input[data-required] { border-color: var(--hui-required-border); }
.hui-entry-input[aria-invalid="true"] { border-color: var(--hui-danger); box-shadow: 0 0 0 3px var(--hui-danger-soft); }
.hui-entry-fixed { display: block; height: var(--hui-control-height); overflow: hidden; color: var(--hui-text-muted); font: 11.5px/var(--hui-control-height) var(--hui-mono); white-space: nowrap; text-overflow: ellipsis; }
.hui-chips { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; min-height: var(--hui-control-height); padding: 3px; cursor: text; }
.hui-chip { display: inline-flex; align-items: center; gap: 1px; max-width: 100%; height: 20px; padding: 0 2px 0 7px; border: 1px solid var(--hui-border); border-radius: 4px; background: var(--hui-sunken); font-size: 11.5px; }
.hui-chip-text { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.hui-part .hui-chip-remove { display: grid; place-items: center; width: 16px; height: 16px; padding: 0; border: 0; border-radius: 3px; background: transparent; color: var(--hui-text-faint); }
.hui-part .hui-chip-remove:hover { background: var(--hui-hover); color: var(--hui-text); }
.hui-chip-remove .hui-glyph { width: 10px; height: 10px; }
.hui-chip-input { flex: 1 0 40px; min-width: 40px; height: 20px; padding: 0 4px; border: 0; background: transparent; color: var(--hui-text); font: 12px var(--hui-font); outline: none; }
.hui-chip-input::placeholder { color: var(--hui-text-faint); }
.hui-chip-input[aria-invalid="true"] { color: var(--hui-danger); text-decoration: underline wavy var(--hui-danger); }

.hui-mappings { margin-top: 6px; border-top: 1px solid var(--hui-border); }
.hui-entry.hui-mapping-entry { grid-template-columns: var(--hui-check-column) minmax(0, 1fr); padding: 0; }
.hui-part .hui-mapping-open { display: grid; grid-template-columns: var(--hui-key-column) minmax(0, 1fr) var(--hui-action-column); align-items: center; width: 100%; min-height: 42px; padding: 4px 0; border: 0; background: transparent; text-align: left; }
.hui-mapping-open .hui-entry-name { font-weight: 600; }
.hui-mapping-meta { display: flex; align-items: center; justify-content: flex-end; gap: 8px; min-width: 0; color: var(--hui-text-faint); font-size: 11.5px; white-space: nowrap; }
.hui-mapping-chevron { display: flex; justify-content: center; color: var(--hui-text-muted); }

.hui-part .hui-add-line { display: flex; align-items: center; gap: 7px; width: 100%; height: 40px; margin-top: 8px; padding: 0 0 0 7px; border: 0; border-top: 1px solid var(--hui-border); background: transparent; color: var(--hui-accent); font-size: 12.5px; font-weight: 500; text-align: left; }
.hui-part .hui-add-line:is([aria-disabled="true"]) { opacity: 0.45; }
.hui-part .hui-add-line:hover:not([aria-disabled="true"]) { background: var(--hui-hover); }
.hui-add-form { align-items: center; row-gap: 8px; margin-top: 8px; padding: 12px 0; border-top: 1px solid var(--hui-border); background: var(--hui-sunken); }
.hui-add-label { grid-column: 2; color: var(--hui-text-muted); font-size: 12px; }
.hui-add-form > .hui-entry-input, .hui-add-form > .hui-select-wrap { grid-column: 3 / 5; }
.hui-add-problem { grid-column: 2 / 5; margin: -2px 0 0; color: var(--hui-danger); font-size: 11.5px; }
.hui-add-actions { grid-column: 2 / 5; display: flex; justify-content: flex-end; gap: 8px; padding-top: 4px; }
.hui-select-wrap { position: relative; display: block; }
.hui-entry-select { padding: 0 28px 0 8px; appearance: none; cursor: pointer; }
.hui-select-wrap .hui-glyph { position: absolute; top: 7px; right: 8px; color: var(--hui-text-muted); pointer-events: none; }
.hui-reference-select .hui-entry-select { padding-left: 28px; font: 12px var(--hui-mono); }
.hui-reference-select .hui-glyph:first-child { right: auto; left: 8px; }
.hui-reference-select[data-disabled] { opacity: 0.6; cursor: not-allowed; }
.hui-reference-select[data-disabled] .hui-entry-select { pointer-events: none; }
.hui-add-kind { grid-column: 2 / 5; }
.hui-add-note { grid-column: 2 / 5; margin: 0; color: var(--hui-text-muted); font-size: 12px; }
.hui-visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.hui-entry-input.hui-add-reference-key { font: 12px var(--hui-mono); }
.hui-add-choices { grid-column: 2 / 5; display: grid; gap: 2px; min-width: 0; margin: 0; padding: 0; border: 0; }
.hui-add-choice { display: flex; align-items: center; gap: 8px; min-height: 28px; padding: 0 6px; border-radius: var(--hui-radius); color: var(--hui-text); font-size: 12.5px; cursor: pointer; }
.hui-add-choice:hover { background: var(--hui-hover); }
.hui-add-choice input { flex: none; width: 14px; height: 14px; margin: 0; accent-color: var(--hui-accent); }
.hui-add-result { grid-column: 2 / 5; min-width: 0; }
.hui-reference-result { border: 1px solid var(--hui-border); border-radius: var(--hui-radius); background: var(--hui-surface); overflow: hidden; }
.hui-reference-result-title { margin: 0; padding: 5px 8px; border-bottom: 1px solid var(--hui-border); color: var(--hui-text-muted); font-size: 11.5px; font-weight: 500; }
.hui-reference-result-lines { margin: 0; padding: 6px 8px; white-space: pre-wrap; overflow-wrap: anywhere; color: var(--hui-text-muted); font: 12px/1.55 var(--hui-mono); }
.hui-reference-result-line[data-new="true"] { color: var(--hui-text); background: var(--hui-accent-soft); border-radius: 3px; }
.hui-reference-result-key { color: var(--hui-yaml-key); }
.hui-reference-result-clash { margin-left: 8px; white-space: nowrap; color: var(--hui-danger); font: 11px var(--hui-font); }
.hui-reference-result-note { margin: 0; padding: 5px 8px; color: var(--hui-text-faint); font-size: 11.5px; }
.hui-reference-result-note[data-tone="danger"] { color: var(--hui-danger); }


.hui-confirm { width: min(340px, calc(100vw - 32px)); padding: 18px 18px 16px; border: 1px solid var(--hui-border); border-radius: 10px; background: var(--hui-raised); color: var(--hui-text); box-shadow: var(--hui-shadow); font: 13px/1.45 var(--hui-font); }
.hui-confirm::backdrop { background: oklch(0.2 0.02 255 / 0.35); }
.hui-confirm-title { margin: 0 0 10px; font-size: 14px; font-weight: 600; }
.hui-confirm-keys { max-height: 160px; margin: 0 0 10px; padding: 6px 10px; overflow: auto; border-radius: 6px; background: var(--hui-sunken); font: 12px/1.6 var(--hui-mono); list-style: none; }
.hui-confirm-tag { margin-left: 8px; padding: 0 5px; border: 1px solid var(--hui-border-strong); border-radius: 4px; color: var(--hui-text-muted); font: 10.5px var(--hui-font); }
.hui-confirm-body { margin: 0 0 16px; color: var(--hui-text-muted); font-size: 12px; }
.hui-confirm-actions { display: flex; justify-content: flex-end; gap: 8px; }

.hui-part .hui-doc-button { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; margin-left: auto; padding: 0; border: 0; border-radius: 4px; background: transparent; color: var(--hui-doc); }
.hui-part .hui-doc-button:hover { background: var(--hui-doc-soft); }
.hui-part .hui-doc-button[aria-expanded="true"] { background: var(--hui-doc); color: var(--hui-surface); }
.hui-part .hui-doc-button .hui-glyph { width: 13px; height: 13px; }
.hui-editor-title-row .hui-doc-button { width: var(--hui-control-height); height: var(--hui-control-height); margin-left: 0; }
.hui-editor-title-row .hui-doc-button .hui-glyph { width: 15px; height: 15px; }
.hui-entry-key .hui-entry-name { min-width: 0; }
.hui-doc-anchor { display: contents; }
.hui-entry.hui-mapping-entry.hui-has-doc > .hui-mapping-open { grid-column: 2; grid-row: 1; }
.hui-has-doc .hui-mapping-open .hui-entry-key { padding-right: 30px; }
.hui-mapping-doc { grid-column: 2; grid-row: 1; z-index: 1; display: flex; align-self: center; width: var(--hui-key-column); padding-right: 10px; pointer-events: none; }
.hui-mapping-doc .hui-doc-button { pointer-events: auto; }

.hui-doc-inline { margin: 0 8px 8px var(--hui-check-column); padding: 12px 12px 14px; border: 1px solid var(--hui-border); border-radius: 6px; background: var(--hui-sunken); }
.hui-doc-inline:first-child { margin-top: 8px; margin-left: 8px; }
.hui-doc-drawer { position: fixed; z-index: 30; display: flex; flex-direction: column; overflow: hidden; background: var(--hui-surface); border: 1px solid var(--hui-border); box-shadow: var(--hui-shadow); }
.hui-doc-pane-head { flex: none; display: flex; align-items: center; gap: 6px; min-height: 40px; padding: 6px 6px 6px 14px; border-bottom: 1px solid var(--hui-border); }
.hui-doc-title { flex: 1; display: flex; align-items: baseline; gap: 8px; min-width: 0; overflow: hidden; font-size: 12.5px; font-weight: 600; white-space: nowrap; text-overflow: ellipsis; }
.hui-doc-title code { font: 12px var(--hui-mono); }
.hui-doc-title span { overflow: hidden; text-overflow: ellipsis; }
.hui-doc-scroll { flex: 1 1 0; min-height: 0; overflow: auto; padding: 14px 16px 20px; }
.hui-doc-page { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; padding: 10px 14px 16px; }
.hui-doc-page > .hui-doc { align-self: stretch; }
.hui-part .hui-doc-back { color: var(--hui-text-muted); font-size: 12px; text-decoration: none; }
.hui-part .hui-doc-back:hover { color: var(--hui-text); }
.hui-doc-split { flex: 0 0 48%; min-height: 0; display: flex; flex-direction: column; border-top: 1px solid var(--hui-border-strong); background: var(--hui-surface); }
.hui-doc-split .hui-doc-pane-head { background: var(--hui-sunken); }
.hui-doc-split[data-collapsed="true"] { flex: none; }
.hui-doc-split[data-collapsed="true"] .hui-doc-pane-head { border-bottom: 0; }
.hui-doc { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.hui-doc-heading { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 8px; margin: 0; font-size: 14px; font-weight: 650; line-height: 1.35; }
.hui-doc-heading code { font: 13px var(--hui-mono); }
.hui-doc-none { margin: 0; color: var(--hui-text-faint); font-size: 12px; }
.hui-doc-unmatched { margin: 0; padding-top: 8px; border-top: 1px dashed var(--hui-border); color: var(--hui-text-faint); font: 11px/1.5 var(--hui-mono); overflow-wrap: anywhere; }

.hui-markdown { min-width: 0; color: var(--hui-text); font-size: 12.5px; line-height: 1.6; overflow-wrap: anywhere; }
.hui-markdown > * { margin: 0; }
.hui-markdown > * + * { margin-top: 10px; }
.hui-markdown h1 { font-size: 15px; font-weight: 650; line-height: 1.35; }
.hui-markdown h2 { font-size: 14px; font-weight: 650; line-height: 1.35; }
.hui-markdown :is(h3, h4, h5, h6) { margin-top: 14px; font-size: 12.5px; font-weight: 650; }
.hui-markdown :is(ul, ol) { padding-left: 20px; }
.hui-markdown li + li { margin-top: 2px; }
.hui-markdown a { color: var(--hui-accent); }
.hui-markdown a:not([href]) { color: inherit; text-decoration: none; }
.hui-markdown code { padding: 1px 4px; border-radius: 3px; background: var(--hui-sunken); font: 11.5px var(--hui-mono); }
.hui-markdown pre { padding: 8px 10px; overflow-x: auto; border-radius: 6px; background: var(--hui-sunken); }
.hui-markdown pre code { padding: 0; background: none; }
.hui-markdown img { display: block; max-width: 100%; height: auto; border: 1px solid var(--hui-border); border-radius: 6px; background: var(--hui-raised); }
.hui-markdown table { display: block; max-width: 100%; overflow-x: auto; border-collapse: collapse; font-size: 12px; }
.hui-markdown :is(th, td) code, .hui-markdown th { white-space: nowrap; }
.hui-markdown table { overflow-wrap: normal; }
.hui-markdown :is(th, td) { padding: 5px 8px; border-bottom: 1px solid var(--hui-border); text-align: left; vertical-align: top; }
.hui-markdown th { color: var(--hui-text-muted); font-size: 11px; font-weight: 600; }
.hui-markdown blockquote { padding: 6px 10px; border-left: 3px solid var(--hui-doc); border-radius: 0 4px 4px 0; background: var(--hui-doc-soft); }
.hui-markdown hr { border: 0; border-top: 1px solid var(--hui-border); }
.hui-markdown li:has(> .hui-task) { margin-left: -18px; list-style: none; }
.hui-markdown .hui-task { display: inline-block; width: 18px; color: var(--hui-text-muted); }
`;
