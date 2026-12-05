/**
 * The file editor: its header, rows, values, nested keys, the add form and the deletion dialog.
 */
export const editorStyles: string = `
.hui-editor-header { flex: none; padding: 6px 8px 6px 4px; border-bottom: 1px solid var(--hui-border); }
.hui-editor-title-row { display: flex; align-items: center; gap: 2px; min-height: 30px; min-width: 0; }
.hui-editor-title {
  min-width: 0;
  padding: 0 4px;
  overflow: hidden;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.hui-file-editor .hui-menu-button {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  min-width: 0;
  height: var(--hui-control-height);
  padding: 0 6px 0 0;
  border: 0;
  border-radius: var(--hui-radius);
  background: transparent;
  color: var(--hui-text);
}
.hui-file-editor .hui-menu-button:hover, .hui-file-editor .hui-menu-button[aria-expanded="true"] {
  background: var(--hui-hover);
}
.hui-file-editor .hui-menu-button .hui-glyph { color: var(--hui-text-muted); }
.hui-editor-spacer { flex: 1 1 auto; }
.hui-save-status {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: var(--hui-control-height);
  color: var(--hui-text-faint);
}
.hui-part .hui-save-status .hui-glyph { width: 13px; height: 13px; }
.hui-save-status[data-state="saved"] { color: var(--hui-success); }
.hui-save-status[data-state="failed"] { color: var(--hui-danger); }
.hui-save-status[data-state="saving"] .hui-glyph { animation: hui-spin 0.9s linear infinite; }
@keyframes hui-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .hui-save-status[data-state="saving"] .hui-glyph { animation: none; } }
.hui-file-editor .hui-file-badge { margin-left: 6px; }
.hui-editor-path {
  min-width: 0;
  padding: 0 8px;
  overflow: hidden;
  color: var(--hui-text-faint);
  font: 11px/16px var(--hui-mono);
  white-space: nowrap;
  text-overflow: ellipsis;
}
.hui-editor-body { flex: 1 1 auto; min-height: 0; overflow: auto; padding-bottom: 8px; }
.hui-editor-note { margin: 0; padding: 8px 12px; color: var(--hui-text-faint); font-size: 11.5px; }

.hui-entries { padding-top: 4px; }
.hui-entry, .hui-add-form, .hui-entry-columns {
  display: grid;
  grid-template-columns: var(--hui-check-column) var(--hui-key-column) var(--hui-type-column) minmax(0, 1fr) var(--hui-action-column);
}
.hui-entry-columns { padding: 6px 0 0; color: var(--hui-text-faint); font-size: 11px; }
.hui-entry-columns > span:nth-child(1) { grid-column: 2; }
.hui-entry-columns > span:nth-child(2) { grid-column: 3; padding-left: 6px; }
.hui-entry-columns > span:nth-child(3) { grid-column: 4; }
.hui-entry { align-items: center; min-height: 38px; padding: 4px 0; }
.hui-entry:hover { background: var(--hui-hover); }
.hui-entry-check {
  justify-self: center;
  width: 14px;
  height: 14px;
  margin: 0;
  accent-color: var(--hui-accent);
  cursor: pointer;
}
.hui-entry-check[aria-disabled="true"] { opacity: 0.45; cursor: not-allowed; }
.hui-entry-key { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 6px; min-width: 0; padding-right: 10px; }
.hui-entry-name { max-width: 100%; overflow: hidden; font-size: 12.5px; white-space: nowrap; text-overflow: ellipsis; }
.hui-entry-comment {
  flex-basis: 100%;
  color: var(--hui-text-faint);
  font-size: 11px;
  line-height: 1.35;
  overflow-wrap: anywhere;
}
.hui-entry-value { grid-column: 4; min-width: 0; }
.hui-entry-type { grid-column: 3; min-width: 0; padding-right: 4px; }
.hui-entry-mark { grid-column: 5; display: flex; justify-content: center; }
.hui-part .hui-type-button {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1px;
  width: 100%;
  height: var(--hui-control-height);
  padding: 0 2px 0 5px;
  border: 1px solid transparent;
  border-radius: var(--hui-radius);
  background: transparent;
  color: var(--hui-text-muted);
  font-size: 11.5px;
  white-space: nowrap;
}
.hui-part .hui-type-button:hover:not([aria-disabled="true"]), .hui-part .hui-type-button[aria-expanded="true"] {
  border-color: var(--hui-border-strong);
  background: var(--hui-raised);
  color: var(--hui-text);
}
.hui-part .hui-type-button[aria-disabled="true"] { color: var(--hui-text-faint); cursor: default; }
.hui-type-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.hui-type-name[data-type="null"] { color: var(--hui-text-faint); }
.hui-part .hui-type-button .hui-glyph { flex: none; width: 10px; height: 10px; opacity: 0.6; }
.hui-entry-input, .hui-entry-select, .hui-chips {
  border: 1px solid var(--hui-border-strong);
  border-radius: var(--hui-radius);
  background: var(--hui-raised);
  color: var(--hui-text);
}
.hui-entry-input, .hui-entry-select {
  width: 100%;
  height: var(--hui-control-height);
  font: 12.5px var(--hui-font);
  outline: none;
}
.hui-entry-input:focus, .hui-entry-select:focus, .hui-chips:focus-within {
  border-color: var(--hui-accent);
  box-shadow: 0 0 0 3px var(--hui-accent-soft);
}
.hui-entry-input { padding: 0 8px; }
.hui-entry-input:hover:not(:disabled) { border-color: var(--hui-text-faint); }
.hui-entry-input:disabled { background: var(--hui-sunken); color: var(--hui-text-faint); }
.hui-entry-input::placeholder { color: var(--hui-text-faint); }
.hui-entry-input.hui-numeric, .hui-entry-input.hui-interpolation {
  font: 12px var(--hui-mono);
  font-variant-numeric: tabular-nums;
}
.hui-entry-input.hui-interpolation { color: var(--hui-yaml-interpolation); }
.hui-entry-input[data-required] { border-color: var(--hui-required-border); }
.hui-entry-input[aria-invalid="true"] { border-color: var(--hui-danger); box-shadow: 0 0 0 3px var(--hui-danger-soft); }
.hui-entry-fixed {
  display: block;
  height: var(--hui-control-height);
  overflow: hidden;
  color: var(--hui-text-muted);
  font: 11.5px/var(--hui-control-height) var(--hui-mono);
  white-space: nowrap;
  text-overflow: ellipsis;
}
.hui-chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  min-height: var(--hui-control-height);
  padding: 3px;
  cursor: text;
}
.hui-chip {
  display: inline-flex;
  align-items: center;
  gap: 1px;
  max-width: 100%;
  height: 20px;
  padding: 0 2px 0 7px;
  border: 1px solid var(--hui-border);
  border-radius: 4px;
  background: var(--hui-sunken);
  font-size: 11.5px;
}
.hui-chip-text { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.hui-part .hui-chip-remove {
  display: grid;
  place-items: center;
  width: 16px;
  height: 16px;
  padding: 0;
  border: 0;
  border-radius: 3px;
  background: transparent;
  color: var(--hui-text-faint);
}
.hui-part .hui-chip-remove:hover { background: var(--hui-hover); color: var(--hui-text); }
.hui-chip-remove .hui-glyph { width: 10px; height: 10px; }
.hui-chip-input {
  flex: 1 0 40px;
  min-width: 40px;
  height: 20px;
  padding: 0 4px;
  border: 0;
  background: transparent;
  color: var(--hui-text);
  font: 12px var(--hui-font);
  outline: none;
}
.hui-chip-input::placeholder { color: var(--hui-text-faint); }
.hui-chip-input[aria-invalid="true"] { color: var(--hui-danger); text-decoration: underline wavy var(--hui-danger); }

.hui-mappings { margin-top: 6px; border-top: 1px solid var(--hui-border); }
.hui-entry.hui-mapping-entry { grid-template-columns: var(--hui-check-column) minmax(0, 1fr); padding: 0; }
.hui-part .hui-mapping-open {
  display: grid;
  grid-template-columns: var(--hui-key-column) minmax(0, 1fr) var(--hui-action-column);
  align-items: center;
  width: 100%;
  min-height: 42px;
  padding: 4px 0;
  border: 0;
  background: transparent;
  text-align: left;
}
.hui-mapping-open .hui-entry-name { font-weight: 600; }
.hui-mapping-meta {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  min-width: 0;
  color: var(--hui-text-faint);
  font-size: 11.5px;
  white-space: nowrap;
}
.hui-mapping-chevron { display: flex; justify-content: center; color: var(--hui-text-muted); }

.hui-part .hui-add-line {
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  height: 40px;
  margin-top: 8px;
  padding: 0 0 0 7px;
  border: 0;
  border-top: 1px solid var(--hui-border);
  background: transparent;
  color: var(--hui-accent);
  font-size: 12.5px;
  font-weight: 500;
  text-align: left;
}
.hui-part .hui-add-line:is([aria-disabled="true"]) { opacity: 0.45; }
.hui-part .hui-add-line:hover:not([aria-disabled="true"]) { background: var(--hui-hover); }
.hui-add-form {
  align-items: center;
  row-gap: 8px;
  margin-top: 8px;
  padding: 12px 0;
  border-top: 1px solid var(--hui-border);
  background: var(--hui-sunken);
}
.hui-add-label { grid-column: 2; color: var(--hui-text-muted); font-size: 12px; }
.hui-add-form > .hui-entry-input, .hui-add-form > .hui-select-wrap { grid-column: 3 / 5; }
.hui-add-problem { grid-column: 2 / 5; margin: -2px 0 0; color: var(--hui-danger); font-size: 11.5px; }
.hui-add-actions { grid-column: 2 / 5; display: flex; justify-content: flex-end; gap: 8px; padding-top: 4px; }
.hui-select-wrap { position: relative; display: block; }
.hui-entry-select { padding: 0 28px 0 8px; appearance: none; cursor: pointer; }
.hui-select-wrap .hui-glyph {
  position: absolute;
  top: 7px;
  right: 8px;
  color: var(--hui-text-muted);
  pointer-events: none;
}
.hui-reference-select .hui-entry-select { padding-left: 28px; font: 12px var(--hui-mono); }
.hui-reference-select .hui-glyph:first-child { right: auto; left: 8px; }
.hui-reference-select[data-disabled] { opacity: 0.6; cursor: not-allowed; }
.hui-reference-select[data-disabled] .hui-entry-select { pointer-events: none; }
.hui-add-kind { grid-column: 2 / 5; }
.hui-add-note { grid-column: 2 / 5; margin: 0; color: var(--hui-text-muted); font-size: 12px; }
.hui-visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.hui-entry-input.hui-add-reference-key { font: 12px var(--hui-mono); }
.hui-add-choices { grid-column: 2 / 5; display: grid; gap: 2px; min-width: 0; margin: 0; padding: 0; border: 0; }
.hui-add-choice {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 28px;
  padding: 0 6px;
  border-radius: var(--hui-radius);
  color: var(--hui-text);
  font-size: 12.5px;
  cursor: pointer;
}
.hui-add-choice:hover { background: var(--hui-hover); }
.hui-add-choice input { flex: none; width: 14px; height: 14px; margin: 0; accent-color: var(--hui-accent); }
.hui-add-result { grid-column: 2 / 5; min-width: 0; }
.hui-reference-result {
  border: 1px solid var(--hui-border);
  border-radius: var(--hui-radius);
  background: var(--hui-surface);
  overflow: hidden;
}
.hui-reference-result-title {
  margin: 0;
  padding: 5px 8px;
  border-bottom: 1px solid var(--hui-border);
  color: var(--hui-text-muted);
  font-size: 11.5px;
  font-weight: 500;
}
.hui-reference-result-lines {
  margin: 0;
  padding: 6px 8px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  color: var(--hui-text-muted);
  font: 12px/1.55 var(--hui-mono);
}
.hui-reference-result-line[data-new="true"] {
  color: var(--hui-text);
  background: var(--hui-accent-soft);
  border-radius: 3px;
}
.hui-reference-result-key { color: var(--hui-yaml-key); }
.hui-reference-result-clash {
  margin-left: 8px;
  white-space: nowrap;
  color: var(--hui-danger);
  font: 11px var(--hui-font);
}
.hui-reference-result-note { margin: 0; padding: 5px 8px; color: var(--hui-text-faint); font-size: 11.5px; }
.hui-reference-result-note[data-tone="danger"] { color: var(--hui-danger); }

.hui-confirm {
  width: min(340px, calc(100vw - 32px));
  padding: 18px 18px 16px;
  border: 1px solid var(--hui-border);
  border-radius: 10px;
  background: var(--hui-raised);
  color: var(--hui-text);
  box-shadow: var(--hui-shadow);
  font: 13px/1.45 var(--hui-font);
}
.hui-confirm::backdrop { background: oklch(0.2 0.02 255 / 0.35); }
.hui-confirm-title { margin: 0 0 10px; font-size: 14px; font-weight: 600; }
.hui-confirm-keys {
  max-height: 160px;
  margin: 0 0 10px;
  padding: 6px 10px;
  overflow: auto;
  border-radius: 6px;
  background: var(--hui-sunken);
  font: 12px/1.6 var(--hui-mono);
  list-style: none;
}
.hui-confirm-tag {
  margin-left: 8px;
  padding: 0 5px;
  border: 1px solid var(--hui-border-strong);
  border-radius: 4px;
  color: var(--hui-text-muted);
  font: 10.5px var(--hui-font);
}
.hui-confirm-body { margin: 0 0 16px; color: var(--hui-text-muted); font-size: 12px; }
.hui-confirm-actions { display: flex; justify-content: flex-end; gap: 8px; }
`;
