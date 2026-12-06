/**
 * Controls shared by the parts: glyphs, buttons, switches, segments, selects, menus, popovers, marks and tooltips, and
 * text kept for screen readers only.
 */
export const controlStyles: string = `
.hui-part .hui-glyph { width: 16px; height: 16px; display: block; flex: none; }
.hui-part :is(.hui-icon-button.hui-small, .hui-button, .hui-link-button, .hui-menu-button, .hui-mapping-chevron, .hui-select-wrap) .hui-glyph {
  width: 14px;
  height: 14px;
}
.hui-part .hui-icon-button {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--hui-control-height);
  height: var(--hui-control-height);
  padding: 0;
  border: 0;
  border-radius: var(--hui-radius);
  background: transparent;
  color: var(--hui-text-muted);
}
.hui-part .hui-icon-button:hover:not(:disabled, [aria-disabled="true"]) {
  background: var(--hui-hover);
  color: var(--hui-text);
}
.hui-part .hui-icon-button:is(:disabled, [aria-disabled="true"]) { opacity: 0.35; }
.hui-part .hui-icon-button.hui-small { width: 24px; height: 24px; }
.hui-part .hui-toggle {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: var(--hui-control-height);
  cursor: pointer;
  user-select: none;
}
.hui-part .hui-toggle input { position: absolute; opacity: 0; width: 1px; height: 1px; margin: 0; }
.hui-part .hui-switch {
  position: relative;
  width: 28px;
  height: 16px;
  flex: none;
  border-radius: 999px;
  background: var(--hui-border-strong);
  transition: background 0.15s;
}
.hui-part .hui-switch::after {
  content: "";
  position: absolute;
  top: 2px;
  left: 2px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--hui-on-accent);
  box-shadow: 0 1px 2px oklch(0 0 0 / 0.25);
  transition: transform 0.15s;
}
.hui-part .hui-toggle input:checked + .hui-switch { background: var(--hui-accent); }
.hui-part .hui-toggle input:checked + .hui-switch::after { transform: translateX(12px); }
.hui-part .hui-toggle input:focus-visible + .hui-switch { outline: 2px solid var(--hui-accent); outline-offset: 2px; }
.hui-part .hui-toggle[data-disabled="true"] { opacity: 0.45; cursor: default; }
.hui-part .hui-toggle-text { color: var(--hui-text-muted); font: 11.5px var(--hui-mono); }
.hui-part .hui-menu {
  position: fixed;
  z-index: 900;
  display: flex;
  flex-direction: column;
  min-width: 180px;
  max-width: 320px;
  max-height: 280px;
  overflow: auto;
  padding: 4px;
  border: 1px solid var(--hui-border);
  border-radius: 8px;
  background: var(--hui-raised);
  box-shadow: var(--hui-shadow);
}
.hui-part .hui-menu-items { display: flex; flex-direction: column; }
.hui-part .hui-menu-item {
  padding: 6px 10px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  text-align: left;
  font-size: 12.5px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.hui-part .hui-menu-item:hover, .hui-part .hui-menu-item:focus { background: var(--hui-accent-soft); }
.hui-part .hui-menu-item:focus { outline: 2px solid var(--hui-accent); outline-offset: -2px; }
.hui-part .hui-menu-heading { padding: 4px 10px 4px; color: var(--hui-text-faint); font-size: 11px; }
.hui-part .hui-menu-item-detailed { display: flex; align-items: center; justify-content: space-between; gap: 14px; }
.hui-menu-item-detail {
  min-width: 0;
  overflow: hidden;
  color: var(--hui-text-faint);
  font: 11px var(--hui-mono);
  text-overflow: ellipsis;
}
.hui-part .hui-menu-item[aria-disabled="true"] { color: var(--hui-text-faint); cursor: default; }
.hui-part .hui-menu-item[aria-disabled="true"]:hover { background: transparent; }
.hui-part .hui-menu-item[aria-disabled="true"] .hui-menu-item-detail { font-family: var(--hui-font); }
.hui-part .hui-menu-item[aria-current="true"] { color: var(--hui-text); font-weight: 600; }
.hui-part .hui-menu-item[aria-current="true"] .hui-menu-item-detail { font-weight: 400; }
.hui-part .hui-popover {
  position: fixed;
  z-index: 900;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 260px;
  max-width: calc(100vw - 16px);
  padding: 10px 12px;
  border: 1px solid var(--hui-border);
  border-radius: 8px;
  background: var(--hui-raised);
  box-shadow: var(--hui-shadow);
  font-size: 12px;
}
.hui-popover-place + .hui-popover-place { padding-top: 8px; border-top: 1px solid var(--hui-border); }
.hui-popover-heading {
  margin: 0 0 4px;
  color: var(--hui-text-muted);
  font: 600 11.5px var(--hui-mono);
  overflow-wrap: anywhere;
}
.hui-popover-facts { display: flex; flex-direction: column; gap: 6px; margin: 0; }
.hui-popover-facts dt { color: var(--hui-text-faint); font-size: 11px; }
.hui-popover-facts dd { margin: 0; font: 12px var(--hui-mono); overflow-wrap: anywhere; }
.hui-popover-facts dd.hui-popover-prose { font: 12px/1.45 var(--hui-font); }
.hui-part .hui-popover-file { font: 12px var(--hui-mono); text-align: left; overflow-wrap: anywhere; }
.hui-glyph-mark { stroke: var(--hui-glyph-mark, var(--hui-on-accent)); }
.hui-final-mark[data-tone="warning"] { --hui-mark-color: var(--hui-caution); --hui-glyph-mark: var(--hui-on-caution); }
.hui-final-mark[data-tone="danger"] { --hui-mark-color: var(--hui-danger); --hui-glyph-mark: var(--hui-on-accent); }
.hui-final-mark[data-tone="neutral"] { --hui-mark-color: var(--hui-text-muted); }
.hui-part .hui-icon-button.hui-final-mark,
.hui-part .hui-icon-button.hui-final-mark:hover:not(:disabled, [aria-disabled="true"]) {
  color: var(--hui-mark-color);
}
.hui-part .hui-icon-button.hui-final-mark[aria-expanded="true"] { background: var(--hui-hover); }
.hui-part .hui-final-mark .hui-glyph { width: 15px; height: 15px; }
.hui-part .hui-tooltip {
  position: fixed;
  z-index: 1000;
  max-width: 280px;
  padding: 4px 8px;
  border: 1px solid var(--hui-border);
  border-radius: var(--hui-radius);
  background: var(--hui-raised);
  box-shadow: var(--hui-shadow);
  color: var(--hui-text);
  font-size: 11px;
  line-height: 1.4;
  white-space: pre-line;
  overflow-wrap: anywhere;
  pointer-events: none;
}
.hui-part .hui-button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: var(--hui-control-height);
  padding: 0 12px;
  border: 1px solid var(--hui-border-strong);
  border-radius: 6px;
  background: var(--hui-raised);
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}
.hui-part .hui-button:hover:not(:disabled, [aria-disabled="true"]) { border-color: var(--hui-text-faint); }
.hui-part .hui-button:is(:disabled, [aria-disabled="true"]) { opacity: 0.45; }
.hui-part .hui-button:is(.hui-primary, .hui-danger) {
  border-color: transparent;
  background: var(--hui-accent);
  color: var(--hui-on-accent);
  font-weight: 600;
}
.hui-part .hui-button.hui-danger { background: var(--hui-danger); }
.hui-part .hui-link-button {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--hui-accent);
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 2px;
}
.hui-segments {
  display: inline-flex;
  flex: none;
  padding: 2px;
  gap: 2px;
  border-radius: 6px;
  background: var(--hui-sunken);
  border: 1px solid var(--hui-border);
}
.hui-part .hui-segment {
  display: inline-flex;
  align-items: center;
  height: 24px;
  padding: 0 10px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--hui-text-muted);
  font-size: 12px;
}
.hui-part .hui-segment:hover:not([aria-disabled="true"]) { color: var(--hui-text); background: var(--hui-hover); }
.hui-part .hui-segment[aria-disabled="true"] { opacity: 0.45; cursor: not-allowed; }
.hui-part .hui-segment[aria-checked="true"] {
  background: var(--hui-raised);
  color: var(--hui-text);
  font-weight: 600;
  box-shadow: 0 0 0 1px var(--hui-border-strong);
}
.hui-select-wrap { position: relative; display: block; }
.hui-entry-select { padding: 0 28px 0 8px; appearance: none; cursor: pointer; }
.hui-select-wrap .hui-glyph {
  position: absolute;
  top: 7px;
  right: 8px;
  color: var(--hui-text-muted);
  pointer-events: none;
}
.hui-visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
`;
