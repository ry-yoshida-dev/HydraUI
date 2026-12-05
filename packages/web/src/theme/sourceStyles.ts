/**
 * A file as it is written: its header and its YAML lines.
 */
export const sourceStyles: string = `
.hui-file-header { flex: none; display: flex; align-items: center; gap: 8px; min-width: 0; padding: 8px 12px 6px; }
.hui-file-path {
  overflow: hidden;
  font-family: var(--hui-mono);
  font-size: 12px;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.hui-file-folder { color: var(--hui-text-muted); }
.hui-file-name { font-weight: 700; }
.hui-file-badge {
  flex: none;
  padding: 1px 6px;
  border: 1px solid var(--hui-border-strong);
  border-radius: 4px;
  color: var(--hui-text-muted);
  font-size: 10.5px;
}
.hui-file-body { flex: 1 1 auto; min-height: 0; overflow: auto; padding-bottom: 8px; }
.hui-yaml { margin: 0; padding: 0; font: 12px/20px var(--hui-mono); }
.hui-yaml-line { display: flex; min-width: max-content; padding-right: 12px; }
.hui-yaml-number {
  flex: none;
  width: 36px;
  padding-right: 10px;
  color: var(--hui-text-faint);
  text-align: right;
  user-select: none;
}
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
`;
