/**
 * The explorer's layout and header, its filter, undo and connection, notices, and the marks of matches and use.
 */
export const explorerStyles: string = `
.hui-explorer, .hui-file-view, .hui-file-editor {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--hui-surface);
}
.hui-explorer-header {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 40px;
  padding: 6px 10px;
  border-bottom: 1px solid var(--hui-border);
}
.hui-explorer-outline {
  flex: 0 1 auto;
  max-height: 55%;
  min-height: 72px;
  overflow: auto;
  background: var(--hui-sunken);
  border-bottom: 1px solid var(--hui-border);
}
.hui-explorer-file { flex: 1 1 0; min-height: 0; }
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
.hui-header-tools { display: inline-flex; align-items: center; gap: 10px; }
.hui-header-divider { flex: none; width: 1px; height: 16px; background: var(--hui-border-strong); }
.hui-undo { display: inline-flex; align-items: center; gap: 2px; }
.hui-split { display: inline-flex; border-radius: var(--hui-radius); }
.hui-split:hover:not([data-disabled]) { background: var(--hui-hover); }
.hui-part .hui-split .hui-icon-button { border-radius: var(--hui-radius) 0 0 var(--hui-radius); }
.hui-part .hui-split:hover:not([data-disabled]) .hui-icon-button { background: transparent; color: var(--hui-text); }
.hui-part .hui-split .hui-icon-button:hover:not(:disabled, [aria-disabled="true"]) { background: var(--hui-hover); }
.hui-part .hui-split-arrow {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: var(--hui-control-height);
  padding: 0;
  border: 0;
  border-radius: 0 var(--hui-radius) var(--hui-radius) 0;
  background: transparent;
  color: var(--hui-text-muted);
}
.hui-part .hui-split-arrow .hui-glyph { width: 10px; height: 10px; }
.hui-part .hui-split:hover:not([data-disabled]) .hui-split-arrow {
  box-shadow: inset 1px 0 0 var(--hui-border-strong);
  color: var(--hui-text);
}
.hui-part .hui-split-arrow:hover:not(:disabled, [aria-disabled="true"]),
.hui-part .hui-split-arrow[aria-expanded="true"] {
  background: var(--hui-hover);
}
.hui-part .hui-split-arrow:is(:disabled, [aria-disabled="true"]) { opacity: 0.35; }
.hui-part .hui-history-menu { width: 280px; max-width: calc(100vw - 16px); }
.hui-part .hui-history-menu .hui-history-item {
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 1px;
  padding: 5px 8px;
}
.hui-part .hui-history-menu .hui-history-item:hover, .hui-part .hui-history-menu .hui-history-item:focus {
  background: transparent;
}
.hui-part .hui-history-menu .hui-history-item:focus { outline: 2px solid var(--hui-accent); outline-offset: -2px; }
.hui-part .hui-history-menu .hui-history-item[data-marked] { background: var(--hui-accent-soft); }
.hui-history-change { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font: 11.5px var(--hui-mono); }
.hui-history-file {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--hui-text-faint);
  font-size: 11px;
}
.hui-history-count {
  flex: none;
  margin-top: 4px;
  padding: 6px 8px 4px;
  border-top: 1px solid var(--hui-border);
  color: var(--hui-text-muted);
  font-size: 11.5px;
  text-align: center;
}
.hui-connection-dot {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--hui-success);
  box-shadow: 0 0 0 3px var(--hui-success-soft);
}
.hui-connection-dot[data-state="connecting"] {
  background: var(--hui-warning);
  box-shadow: 0 0 0 3px var(--hui-warning-soft);
}
.hui-connection-dot[data-state="closed"] {
  background: var(--hui-danger);
  box-shadow: 0 0 0 3px var(--hui-danger-soft);
}
.hui-filter {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  height: var(--hui-control-height);
  padding: 0 8px;
  border: 1px solid var(--hui-border-strong);
  border-radius: 6px;
  background: var(--hui-raised);
  color: var(--hui-text-faint);
}
.hui-filter:focus-within { border-color: var(--hui-accent); box-shadow: 0 0 0 3px var(--hui-accent-soft); }
.hui-filter .hui-glyph { flex: none; width: 14px; height: 14px; }
.hui-filter input {
  flex: 1;
  min-width: 0;
  border: 0;
  background: transparent;
  color: var(--hui-text);
  font: 12.5px var(--hui-font);
  outline: none;
}
.hui-notice {
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  margin: 0;
  padding: 8px 12px;
  border-bottom: 1px solid var(--hui-border);
  font-size: 12px;
}
.hui-notice[data-tone="danger"] { background: var(--hui-danger-soft); }
.hui-notice[data-tone="warning"] { background: var(--hui-warning-soft); }
.hui-notice-message { display: flex; align-items: flex-start; gap: 6px; }
.hui-notice-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.hui-notice[data-tone="danger"] .hui-notice-message .hui-glyph { color: var(--hui-danger); }
.hui-part .hui-notice-message .hui-glyph { width: 14px; height: 14px; margin-top: 1px; }
.hui-notice[data-tone="warning"] .hui-notice-message .hui-glyph { color: var(--hui-warning); }
.hui-diff {
  align-self: stretch;
  padding: 4px 0;
  border-radius: 4px;
  background: var(--hui-raised);
  font: 11.5px/1.5 var(--hui-mono);
  overflow-x: auto;
}
.hui-diff-line { padding: 0 8px; white-space: pre; }
.hui-diff-line[data-kind="removed"] { background: var(--hui-danger-soft); }
.hui-diff-line[data-kind="added"] { background: var(--hui-success-soft); }
.hui-diff-sign { display: inline-block; width: 1.2em; color: var(--hui-text-muted); }
.hui-diff-more { padding: 0 8px; color: var(--hui-text-muted); font-family: var(--hui-font); }
.hui-part mark.hui-match { background: var(--hui-warning-soft); color: inherit; border-radius: 2px; }
.hui-map-node[data-filtered-out="true"] { opacity: 0.35; }

.hui-usage {
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  border: 1.5px solid var(--hui-accent);
  background: var(--hui-accent);
}
.hui-usage[data-in-use="false"] { border-color: var(--hui-text-faint); background: transparent; }
`;
