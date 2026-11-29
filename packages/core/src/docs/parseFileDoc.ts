import type { DocSection } from "./DocSection.js";
import type { FileDoc } from "./FileDoc.js";

const SECTION_HEADING: RegExp = /^ {0,3}##[ \t]+(.*?)(?:[ \t]+#+)?[ \t]*$/;
const FILE_HEADING: RegExp = /^ {0,3}#[ \t]/;
const FENCE: RegExp = /^ {0,3}(`{3,}|~{3,})/;
const CODE_SPAN_KEY: RegExp = /^`([^`]+)`[ \t]*(.*)$/;

/**
 * Split the explanation of a YAML file by its level-2 headings, each naming the key its text explains, as
 * `## thresholds.iou` or, with a title, `` ## `thresholds.iou` Overlap threshold ``. Text before the first one explains
 * the file; a level-1 heading after it ends the key's text and starts more about the file. Headings inside fenced code
 * blocks are text.
 *
 * @param markdown - The explanation.
 * @returns Its parts.
 */
export function parseFileDoc(markdown: string): FileDoc {
  const overview: string[] = [];
  const sections: Map<string, DocSection> = new Map();
  let current: { readonly key: string; readonly title: string | null; readonly lines: string[] } | undefined;
  let fence: string | undefined;
  const close = (): void => {
    if (current !== undefined && !sections.has(current.key)) {
      sections.set(current.key, { key: current.key, title: current.title, markdown: current.lines.join("\n").trim() });
    }
    current = undefined;
  };
  for (const line of markdown.split(/\r?\n/)) {
    const fenceMark: string | undefined = FENCE.exec(line)?.[1];
    if (fenceMark !== undefined && (fence === undefined || fenceMark.startsWith(fence))) {
      fence = fence === undefined ? fenceMark : undefined;
    }
    const heading: string | undefined = fence === undefined ? SECTION_HEADING.exec(line)?.[1] : undefined;
    if (heading !== undefined && heading !== "") {
      close();
      const named: RegExpExecArray | null = CODE_SPAN_KEY.exec(heading);
      current = named === null ? { key: heading, title: null, lines: [] } : { key: named[1] ?? "", title: named[2] || null, lines: [] };
      continue;
    }
    if (fence === undefined && fenceMark === undefined && FILE_HEADING.test(line)) {
      close();
    }
    (current?.lines ?? overview).push(line);
  }
  close();
  const overviewText: string = overview.join("\n").trim();
  return { overview: overviewText === "" ? null : overviewText, sections };
}
