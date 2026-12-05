/**
 * The structure map: its toolbar, viewport, links and the tree of configs.
 */
export const structureStyles: string = `
.hui-structure-map { display: flex; flex-direction: column; height: 320px; overflow: hidden; }
.hui-explorer-map { height: 45%; max-height: none; overflow: hidden; }
.hui-explorer-map > .hui-structure-map { height: 100%; }
.hui-map-toolbar {
  flex: none;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px 8px 4px 6px;
  border-bottom: 1px solid var(--hui-border);
  background: var(--hui-surface);
}
.hui-map-zoom {
  min-width: 38px;
  color: var(--hui-text-muted);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
  text-align: center;
}
.hui-map-toolbar-end { display: flex; margin-left: auto; font-size: 12px; }
.hui-part .hui-toggle[data-disabled="true"] { opacity: 0.45; cursor: default; }
.hui-map-viewport {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  overflow: hidden;
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.hui-map-viewport[data-dragging="true"] { cursor: grabbing; }
.hui-part .hui-map-viewport:focus-visible { outline-offset: -2px; }
.hui-map-canvas { position: absolute; left: 0; top: 0; padding: 16px 24px 24px 64px; transform-origin: 0 0; }
.hui-map-links {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}
.hui-map-link { fill: none; stroke: var(--hui-line); stroke-width: 1.25; stroke-dasharray: 4 4; stroke-linecap: round; }
.hui-map-link[data-kind="uses"] { stroke: var(--hui-dependency-uses); stroke-width: 2; stroke-dasharray: none; }
.hui-map-link[data-kind="usedBy"] { stroke: var(--hui-dependency-used-by); stroke-width: 2; stroke-dasharray: none; }
.hui-map-arrow { fill: var(--hui-line); }
.hui-map-arrow[data-kind="uses"] { fill: var(--hui-dependency-uses); }
.hui-map-arrow[data-kind="usedBy"] { fill: var(--hui-dependency-used-by); }
.hui-map-tree { position: relative; display: inline-flex; flex-direction: column; align-items: flex-start; }
.hui-map-branch { display: flex; align-items: flex-start; }
.hui-map-node {
  display: flex;
  flex-direction: column;
  justify-content: center;
  flex: none;
  width: var(--hui-map-node-width);
  height: var(--hui-map-node-height);
  padding: 0 7px;
  border: 1px solid var(--hui-border-strong);
  border-radius: 7px;
  background: var(--hui-raised);
  text-align: left;
  line-height: 15px;
}
.hui-map-node:hover:not([aria-disabled="true"]) { border-color: var(--hui-accent); }
.hui-map-node[aria-current="true"] {
  border-color: var(--hui-accent);
  box-shadow: inset 0 0 0 1px var(--hui-accent);
  background: var(--hui-accent-soft);
}
.hui-map-node[data-file="false"] { background: var(--hui-sunken); border-style: dashed; }
.hui-map-node[data-dependency="uses"] {
  border-color: var(--hui-dependency-uses);
  box-shadow: inset 0 0 0 1px var(--hui-dependency-uses);
}
.hui-map-node[data-dependency="usedBy"] {
  border-color: var(--hui-dependency-used-by);
  box-shadow: inset 0 0 0 1px var(--hui-dependency-used-by);
}
.hui-map-folder {
  overflow: hidden;
  color: var(--hui-text-muted);
  font-size: 10.5px;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.hui-map-node[aria-current="true"] .hui-map-folder { color: var(--hui-accent); }
.hui-map-name { overflow: hidden; font-size: 11.5px; font-weight: 600; white-space: nowrap; text-overflow: ellipsis; }
.hui-map-node[data-file="false"] .hui-map-name { color: var(--hui-text-muted); font-weight: 500; }
.hui-map-children { position: relative; display: flex; flex-direction: column; margin-left: var(--hui-map-gap); }
.hui-map-children::before {
  content: "";
  position: absolute;
  left: calc(var(--hui-map-gap) * -1);
  top: calc(var(--hui-map-node-height) / 2);
  width: calc(var(--hui-map-gap) / 2);
  border-top: 1px solid var(--hui-line);
}
.hui-map-child { position: relative; padding-bottom: var(--hui-map-row-gap); }
.hui-map-child:last-child { padding-bottom: 0; }
.hui-map-child::before {
  content: "";
  position: absolute;
  left: calc(var(--hui-map-gap) / -2);
  top: calc(var(--hui-map-node-height) / 2);
  width: calc(var(--hui-map-gap) / 2);
  border-top: 1px solid var(--hui-line);
}
.hui-map-child::after {
  content: "";
  position: absolute;
  left: calc(var(--hui-map-gap) / -2);
  top: 0;
  bottom: 0;
  border-left: 1px solid var(--hui-line);
}
.hui-map-child:first-child::after { top: calc(var(--hui-map-node-height) / 2); }
.hui-map-child:last-child::after { bottom: auto; height: calc(var(--hui-map-node-height) / 2); }
.hui-map-child:only-child::after { display: none; }
.hui-map-top { margin-top: var(--hui-map-row-gap); }
.hui-map-top::before {
  top: calc(var(--hui-map-row-gap) * -1);
  width: 0;
  height: var(--hui-map-row-gap);
  left: calc(var(--hui-map-gap) / -2);
  border-top: 0;
  border-left: 1px solid var(--hui-line);
}
.hui-map-top > .hui-map-child:first-child::after { top: 0; }
.hui-map-top > .hui-map-child:only-child::after {
  display: block;
  top: 0;
  bottom: auto;
  height: calc(var(--hui-map-node-height) / 2);
}
`;
