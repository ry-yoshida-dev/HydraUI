import type { ReactElement } from "react";

import type { IconName } from "./IconName.js";
import type { IconProps } from "./IconProps.js";

const STROKE = { fill: "none", stroke: "currentColor", strokeWidth: 1.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/**
 * 16 px line glyph, decorative: the control carrying it supplies the accessible name.
 *
 * @returns The SVG element.
 */
export function Icon({ name }: IconProps): ReactElement {
  return (
    <svg className="hui-glyph" viewBox="0 0 16 16" aria-hidden="true">
      <g {...STROKE}>{paths(name)}</g>
    </svg>
  );
}

function paths(name: IconName): ReactElement {
  switch (name) {
    case "logo":
      // One body branching into three heads.
      return (
        <>
          <path d="M8 14V8M8 8 3.5 4M8 8l4.5-4M8 8V3" />
          <circle cx="3.5" cy="3.5" r="1.5" />
          <circle cx="12.5" cy="3.5" r="1.5" />
          <circle cx="8" cy="2.5" r="1.5" />
        </>
      );
    case "group":
      return <path d="M8 2.25 13.75 5 8 7.75 2.25 5zM2.25 8 8 10.75 13.75 8M2.25 11 8 13.75 13.75 11" />;
    case "reset":
      return <path d="M3.25 3.5v3h3M3.6 6.25A5 5 0 1 1 3 8.5" />;
    case "reload":
      // The reset arrow turned the other way: read again rather than go back.
      return <path d="M12.75 3.5v3h-3M12.4 6.25A5 5 0 1 0 13 8.5" />;
    case "copy":
      return (
        <>
          <rect x="5.25" y="5.25" width="8" height="8.5" rx="1.25" />
          <path d="M10.75 5.25V3.5a1.25 1.25 0 0 0-1.25-1.25H4a1.25 1.25 0 0 0-1.25 1.25v6a1.25 1.25 0 0 0 1.25 1.25h1.25" />
        </>
      );
    case "search":
      return (
        <>
          <circle cx="7" cy="7" r="4.25" />
          <path d="m10.25 10.25 3.5 3.5" />
        </>
      );
    case "usedBy":
      return <path d="M13.5 3.5v4a2 2 0 0 1-2 2h-8M6.5 6.5l-3 3 3 3" />;
    case "edit":
      return <path d="M10.25 3.25 12.75 5.75 6 12.5H3.5V10zM8.75 4.75l2.5 2.5" />;
    case "arrow":
      return <path d="M2.5 8h10M9.5 5l3 3-3 3" />;
    case "link":
      // Two chain links: a key that points at another file.
      return (
        <path d="M6.75 9.25 9.25 6.75M7.5 4.5l1.25-1.25a2.475 2.475 0 0 1 3.5 3.5L11 8M8.5 11.5l-1.25 1.25a2.475 2.475 0 0 1-3.5-3.5L5 8" />
      );
    case "warning":
      return <path d="M8 2.5 14 13H2zM8 6.5v3M8 11.25v.01" />;
    case "alert":
      // Filled, so that it reads at a glance; the exclamation mark takes the color `--hui-glyph-mark` gives it.
      return (
        <>
          <path d="M8 2 14.25 13.25H1.75z" fill="currentColor" />
          <path className="hui-glyph-mark" d="M8 6.25v3.25M8 11.4v.01" strokeWidth={1.7} />
        </>
      );
    case "equals":
      return <path d="M3.5 6h9M3.5 10h9" strokeWidth={1.7} />;
    case "discard":
      return <path d="M3 4.5h10M6.25 4.5V3h3.5v1.5M4.5 4.5l.75 9h5.5l.75-9" />;
    case "connection":
      return <path d="M6 2v3M10 2v3M4.5 5h7v2.5a3.5 3.5 0 0 1-7 0zM8 11v3" />;
    case "back":
      return <path d="M10 3.5 5.5 8l4.5 4.5" />;
    case "chevronDown":
      return <path d="M4 6l4 4 4-4" />;
    case "chevronUp":
      return <path d="M4 10l4-4 4 4" />;
    case "doc":
      // A page with its corner folded and two lines of text.
      return <path d="M3.5 2.25h6l3 3v8.5h-9zM9.5 2.25v3h3M5.75 8.5h4.5M5.75 11h3" />;
    case "chevronRight":
      return <path d="M6 4l4 4-4 4" />;
    case "plus":
      return <path d="M8 3v10M3 8h10" />;
    case "minus":
      return <path d="M3 8h10" />;
    case "fit":
      // Four corners framing the whole.
      return <path d="M3 6V3h3M10 3h3v3M13 10v3h-3M6 13H3v-3" />;
    case "close":
      return <path d="M4 4l8 8M12 4l-8 8" />;
    case "undo":
      // A hook turning back to the left, as in office suites.
      return <path d="M5.5 3.25 2.5 6.25l3 3M2.5 6.25H9a3.5 3.5 0 0 1 0 7H6.5" />;
    case "redo":
      return <path d="M10.5 3.25l3 3-3 3M13.5 6.25H7a3.5 3.5 0 0 0 0 7h2.5" />;
    case "check":
      return <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />;
    case "saving":
      // Three quarters of a circle, turned while a save is in flight.
      return <path d="M8 2.75A5.25 5.25 0 1 1 2.75 8" />;
    default: {
      const unreachable: never = name;
      throw new TypeError(`Unknown icon: ${String(unreachable)}`);
    }
  }
}
