/**
 * The file tree.
 */
export const fileTreeStyles: string = `
.hui-file-tree { padding: 6px 0 8px; overflow: auto; }
.hui-tree-row {
  display: flex;
  align-items: center;
  width: 100%;
  height: 26px;
  padding: 0 10px;
  border: 0;
  background: transparent;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}
.hui-tree-row[aria-disabled="true"] { cursor: default; }
.hui-part .hui-tree-row:focus-visible { outline-offset: -2px; }
.hui-tree-row:hover:not([aria-disabled="true"]) { background: var(--hui-hover); }
.hui-tree-row[aria-selected="true"] { background: var(--hui-accent-soft); }
.hui-tree-guide {
  flex: none;
  align-self: stretch;
  width: 14px;
  margin-left: 3px;
  border-left: 1px solid var(--hui-border);
}
.hui-tree-marker {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  margin-right: 4px;
  color: var(--hui-text-faint);
}
.hui-part .hui-tree-marker .hui-glyph { width: 10px; height: 10px; transition: transform 120ms ease; }
.hui-tree-row[aria-expanded="false"] .hui-tree-marker .hui-glyph { transform: rotate(-90deg); }
.hui-tree-name { overflow: hidden; text-overflow: ellipsis; font-size: 12.5px; }
.hui-tree-row[data-kind="directory"] .hui-tree-name { font-weight: 600; }
.hui-tree-row[data-in-use="false"] .hui-tree-name { color: var(--hui-text-faint); }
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
