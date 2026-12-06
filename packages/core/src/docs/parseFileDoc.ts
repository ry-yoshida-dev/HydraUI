import type { DocSection } from "./DocSection.js";
import type { FileDoc } from "./FileDoc.js";

const ATX_HEADING: RegExp = /^ {0,3}(#{1,6})(?=[ \t]|$)(.*)$/;
const CLOSING_HASHES: RegExp = /(?:^|[ \t]+)#+$/;
const SETEXT_UNDERLINE: RegExp = /^ {0,3}(=+|-+)[ \t]*$/;
const OPENING_FENCE: RegExp = /^ {0,3}(`{3,}|~{3,})(.*)$/;
const CLOSING_FENCE: RegExp = /^ {0,3}(`{3,}|~{3,})[ \t]*$/;
// Lines that start a block of their own, so a setext underline after them is a thematic break, not a heading.
const BLOCK_START: RegExp = /^(?: {0,3}(?:>|[-+*][ \t]|\d{1,9}[.)][ \t]|<)| {4}|\t)/;
const CODE_SPAN_KEY: RegExp = /^`([^`]+)`[ \t]*(.*)$/;

/**
 * Split the explanation of a YAML file by its level-2 headings, written `## key` or underlined with `---`, each naming
 * the key its text explains, as `## thresholds.iou` or, with a title, `` ## `thresholds.iou` Overlap threshold ``.
 * Text before the first one explains the file; a level-1 heading after it ends the key's text and starts more about
 * the file. Headings inside fenced code blocks are text. A second part about the same key is kept apart as a duplicate.
 *
 * @param markdown - The explanation.
 * @returns Its parts.
 */
export function parseFileDoc(markdown: string): FileDoc {
  const overview: string[] = [];
  const sections: Map<string, DocSection> = new Map();
  const duplicateSections: DocSection[] = [];
  let current: { readonly key: string; readonly title: string | null; readonly lines: string[] } | undefined;
  let fence: string | undefined;
  // Lines at the end of the text being collected that form a paragraph a setext underline would turn into a heading.
  let paragraphLines: number = 0;
  const close = (): void => {
    if (current !== undefined) {
      const section: DocSection = { key: current.key, title: current.title, markdown: current.lines.join("\n").trim() };
      if (sections.has(section.key)) {
        duplicateSections.push(section);
      } else {
        sections.set(section.key, section);
      }
    }
    current = undefined;
  };
  const open = (heading: string): void => {
    close();
    const named: RegExpExecArray | null = CODE_SPAN_KEY.exec(heading);
    current = named === null ? { key: heading, title: null, lines: [] } : { key: named[1] ?? "", title: named[2] || null, lines: [] };
  };
  const collected = (): string[] => current?.lines ?? overview;
  for (const line of markdown.split(/\r?\n/)) {
    if (fence !== undefined) {
      const closing: string | undefined = CLOSING_FENCE.exec(line)?.[1];
      if (closing !== undefined && closing[0] === fence[0] && closing.length >= fence.length) {
        fence = undefined;
      }
      collected().push(line);
      continue;
    }
    const opening: RegExpExecArray | null = OPENING_FENCE.exec(line);
    if (opening !== null && !(opening[1]?.startsWith("`") === true && opening[2]?.includes("`") === true)) {
      fence = opening[1];
      paragraphLines = 0;
      collected().push(line);
      continue;
    }
    const atx: RegExpExecArray | null = ATX_HEADING.exec(line);
    if (atx !== null) {
      paragraphLines = 0;
      const level: number = atx[1]?.length ?? 0;
      const heading: string = (atx[2] ?? "").trim().replace(CLOSING_HASHES, "").trim();
      if (level === 2 && heading !== "") {
        open(heading);
        continue;
      }
      if (level === 1) {
        close();
      }
      collected().push(line);
      continue;
    }
    const underline: string | undefined = paragraphLines > 0 ? SETEXT_UNDERLINE.exec(line)?.[1] : undefined;
    if (underline !== undefined) {
      const text: string[] = collected().splice(-paragraphLines, paragraphLines);
      paragraphLines = 0;
      if (underline.startsWith("-")) {
        open(text.map((textLine: string) => textLine.trim()).join(" "));
      } else {
        close();
        overview.push(...text, line);
      }
      continue;
    }
    if (line.trim() === "") {
      paragraphLines = 0;
    } else if (paragraphLines > 0 || !BLOCK_START.test(line)) {
      paragraphLines += 1;
    }
    collected().push(line);
  }
  close();
  const overviewText: string = overview.join("\n").trim();
  return { overview: overviewText === "" ? null : overviewText, sections, duplicateSections };
}
