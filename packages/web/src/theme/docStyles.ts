/**
 * Explanations: their buttons, the places they open, and their Markdown.
 */
export const docStyles: string = `
.hui-part .hui-doc-button {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  margin-left: auto;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--hui-doc);
}
.hui-part .hui-doc-button:hover { background: var(--hui-doc-soft); }
.hui-part .hui-doc-button[aria-expanded="true"] { background: var(--hui-doc); color: var(--hui-surface); }
.hui-part .hui-doc-button .hui-glyph { width: 13px; height: 13px; }
.hui-editor-title-row .hui-doc-button {
  width: var(--hui-control-height);
  height: var(--hui-control-height);
  margin-left: 0;
}
.hui-editor-title-row .hui-doc-button .hui-glyph { width: 15px; height: 15px; }
.hui-entry-key .hui-entry-name { min-width: 0; }
.hui-doc-anchor { display: contents; }
.hui-entry.hui-mapping-entry.hui-has-doc > .hui-mapping-open { grid-column: 2; grid-row: 1; }
.hui-has-doc .hui-mapping-open .hui-entry-key { padding-right: 30px; }
.hui-mapping-doc {
  grid-column: 2;
  grid-row: 1;
  z-index: 1;
  display: flex;
  align-self: center;
  width: var(--hui-key-column);
  padding-right: 10px;
  pointer-events: none;
}
.hui-mapping-doc .hui-doc-button { pointer-events: auto; }

.hui-doc-inline {
  margin: 0 8px 8px var(--hui-check-column);
  padding: 12px 12px 14px;
  border: 1px solid var(--hui-border);
  border-radius: 6px;
  background: var(--hui-sunken);
}
.hui-doc-inline:first-child { margin-top: 8px; margin-left: 8px; }
.hui-doc-drawer {
  position: fixed;
  z-index: 30;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--hui-surface);
  border: 1px solid var(--hui-border);
  box-shadow: var(--hui-shadow);
}
.hui-doc-pane-head {
  flex: none;
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 6px 6px 6px 14px;
  border-bottom: 1px solid var(--hui-border);
}
.hui-doc-title {
  flex: 1;
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
  overflow: hidden;
  font-size: 12.5px;
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.hui-doc-title code { font: 12px var(--hui-mono); }
.hui-doc-title span { overflow: hidden; text-overflow: ellipsis; }
.hui-doc-scroll { flex: 1 1 0; min-height: 0; overflow: auto; padding: 14px 16px 20px; }
.hui-doc-page { display: flex; flex-direction: column; align-items: flex-start; gap: 12px; padding: 10px 14px 16px; }
.hui-doc-page > .hui-doc { align-self: stretch; }
.hui-part .hui-doc-back { color: var(--hui-text-muted); font-size: 12px; text-decoration: none; }
.hui-part .hui-doc-back:hover { color: var(--hui-text); }
.hui-doc-split {
  flex: 0 0 48%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--hui-border-strong);
  background: var(--hui-surface);
}
.hui-doc-split .hui-doc-pane-head { background: var(--hui-sunken); }
.hui-doc-split[data-collapsed="true"] { flex: none; }
.hui-doc-split[data-collapsed="true"] .hui-doc-pane-head { border-bottom: 0; }
.hui-doc { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
.hui-doc-heading {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 8px;
  margin: 0;
  font-size: 14px;
  font-weight: 650;
  line-height: 1.35;
}
.hui-doc-heading code { font: 13px var(--hui-mono); }
.hui-doc-none { margin: 0; color: var(--hui-text-faint); font-size: 12px; }
.hui-doc-unmatched {
  margin: 0;
  padding-top: 8px;
  border-top: 1px dashed var(--hui-border);
  color: var(--hui-text-faint);
  font: 11px/1.5 var(--hui-mono);
  overflow-wrap: anywhere;
}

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
.hui-markdown code {
  padding: 1px 4px;
  border-radius: 3px;
  background: var(--hui-sunken);
  font: 11.5px var(--hui-mono);
}
.hui-markdown pre { padding: 8px 10px; overflow-x: auto; border-radius: 6px; background: var(--hui-sunken); }
.hui-markdown pre code { padding: 0; background: none; }
.hui-markdown img {
  display: block;
  max-width: 100%;
  height: auto;
  border: 1px solid var(--hui-border);
  border-radius: 6px;
  background: var(--hui-raised);
}
.hui-markdown table { display: block; max-width: 100%; overflow-x: auto; border-collapse: collapse; font-size: 12px; }
.hui-markdown :is(th, td) code, .hui-markdown th { white-space: nowrap; }
.hui-markdown table { overflow-wrap: normal; }
.hui-markdown :is(th, td) {
  padding: 5px 8px;
  border-bottom: 1px solid var(--hui-border);
  text-align: left;
  vertical-align: top;
}
.hui-markdown th { color: var(--hui-text-muted); font-size: 11px; font-weight: 600; }
.hui-markdown blockquote {
  padding: 6px 10px;
  border-left: 3px solid var(--hui-doc);
  border-radius: 0 4px 4px 0;
  background: var(--hui-doc-soft);
}
.hui-markdown hr { border: 0; border-top: 1px solid var(--hui-border); }
.hui-markdown li:has(> .hui-task) { margin-left: -18px; list-style: none; }
.hui-markdown .hui-task { display: inline-block; width: 18px; color: var(--hui-text-muted); }
`;
