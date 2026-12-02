"""Carrying the lines edits change over to the text of a file, leaving the others as written."""

from __future__ import annotations

from difflib import SequenceMatcher


class LineMerge:
    """
    Applies to the original text of a file only the lines that edits changed.

    ruamel.yaml writes a whole file when it dumps one, so lines no edit touched can
    come out normalized, such as ``a: ~`` as ``a:`` or ``[1,2]`` as ``[1, 2]``. The
    merge compares the file as ruamel.yaml writes it without edits (the baseline)
    with the file as it writes it edited, and replaces in the original only the
    lines that differ.

    Comment lines stay with what they describe, the line below them: a removed
    entry or key takes the comment lines just above it at its indentation, but
    leaves the ones below it, which describe the next one; an added line goes
    right after the last line of content before it, above comments describing
    what follows. The comments at the top of the file stay first.
    """

    def merged(self, original: str, baseline: str, edited: str) -> str:
        """
        Merge the edited lines into the original text.

        Parameters
        ----------
        original : str
            Text of the file as written.
        baseline : str
            The original as ruamel.yaml writes it without edits.
        edited : str
            The original as ruamel.yaml writes it with the edits made.

        Returns
        -------
        str
            The original with the lines that differ between ``baseline`` and
            ``edited`` replaced, in the original's line endings.
        """
        original_lines: list[str] = self._lines(original)
        baseline_lines: list[str] = self._lines(baseline)
        edited_lines: list[str] = self._lines(edited)
        anchors: list[int | None] = self._anchors(original_lines, baseline_lines)
        hunks: list[tuple[int, int, int, int]] = self._hunks(baseline_lines, edited_lines, anchors)
        if not hunks:
            return original
        first_content: int = next(
            (index for index, line in enumerate(original_lines) if self._is_content(line)), len(original_lines)
        )
        merged_lines: list[str] = []
        cursor: int = 0
        for baseline_start, baseline_end, edited_start, edited_end in hunks:
            start: int = self._anchor(anchors, baseline_start)
            end: int = self._anchor(anchors, baseline_end)
            if edited_start == edited_end:
                start, end = self._deleted_range(original_lines, start, end, max(cursor, first_content))
            elif baseline_start == baseline_end:
                start = end = self._insertion_point(original_lines, start, max(cursor, first_content))
            merged_lines.extend(original_lines[cursor:start])
            merged_lines.extend(edited_lines[edited_start:edited_end])
            cursor = end
        merged_lines.extend(original_lines[cursor:])
        newline: str = "\r\n" if "\r\n" in original else "\n"
        return newline.join(merged_lines) + newline if merged_lines else ""

    @staticmethod
    def _lines(text: str) -> list[str]:
        lines: list[str] = text.replace("\r\n", "\n").split("\n")
        return lines[:-1] if lines and lines[-1] == "" else lines

    @staticmethod
    def _anchors(original: list[str], baseline: list[str]) -> list[int | None]:
        # Line boundaries of the baseline that have a known place in the original; inside lines ruamel.yaml wrote
        # differently in number, such as a block it reflowed, the boundaries have none.
        anchors: list[int | None] = [None] * (len(baseline) + 1)
        anchors[0], anchors[-1] = 0, len(original)
        matcher: SequenceMatcher[str] = SequenceMatcher(None, original, baseline, autojunk=False)
        for tag, original_start, original_end, baseline_start, baseline_end in matcher.get_opcodes():
            if tag == "equal" or original_end - original_start == baseline_end - baseline_start:
                for offset in range(baseline_end - baseline_start + 1):
                    anchors[baseline_start + offset] = original_start + offset
            else:
                anchors[baseline_start] = original_start
                anchors[baseline_end] = original_end
        return anchors

    @staticmethod
    def _hunks(baseline: list[str], edited: list[str], anchors: list[int | None]) -> list[tuple[int, int, int, int]]:
        # Ranges of baseline and edited lines that differ, widened to anchored boundaries; the lines a range gains by
        # widening are equal in both, so the widened edited range still holds exactly the edited text.
        hunks: list[tuple[int, int, int, int]] = []
        matcher: SequenceMatcher[str] = SequenceMatcher(None, baseline, edited, autojunk=False)
        for tag, baseline_start, baseline_end, edited_start, edited_end in matcher.get_opcodes():
            if tag == "equal":
                continue
            start: int = baseline_start
            while anchors[start] is None:
                start -= 1
            end: int = baseline_end
            while anchors[end] is None:
                end += 1
            hunk: tuple[int, int, int, int] = (
                start,
                end,
                edited_start - (baseline_start - start),
                edited_end + (end - baseline_end),
            )
            if hunks and start < hunks[-1][1]:
                previous: tuple[int, int, int, int] = hunks.pop()
                hunk = (previous[0], max(previous[1], end), previous[2], max(previous[3], hunk[3]))
            hunks.append(hunk)
        return hunks

    @staticmethod
    def _anchor(anchors: list[int | None], boundary: int) -> int:
        anchor: int | None = anchors[boundary]
        if anchor is None:
            raise ValueError(f"boundary {boundary} of the baseline has no place in the original")
        return anchor

    def _deleted_range(self, lines: list[str], start: int, end: int, floor: int) -> tuple[int, int]:
        content: list[int] = [index for index in range(start, end) if self._is_content(lines[index])]
        if not content:
            # Only comments and blank lines: they belong to what is still there.
            return start, start
        trailing: list[str] = lines[content[-1] + 1 : end]
        if any(self._is_comment(line) for line in trailing):
            end = content[-1] + 1
        # The lines a removal takes above its first line are the comment lines right above it at its indentation.
        start = content[0]
        indent: int = self._indent_of(lines[start])
        while start > floor and self._is_comment(lines[start - 1]) and self._indent_of(lines[start - 1]) == indent:
            start -= 1
        return start, end

    def _insertion_point(self, lines: list[str], point: int, floor: int) -> int:
        moved: int = point
        while moved > floor and not self._is_content(lines[moved - 1]):
            moved -= 1
        return moved if moved > 0 and self._is_content(lines[moved - 1]) else point

    @staticmethod
    def _is_content(line: str) -> bool:
        stripped: str = line.strip()
        return bool(stripped) and not stripped.startswith("#")

    @staticmethod
    def _is_comment(line: str) -> bool:
        return line.lstrip().startswith("#")

    @staticmethod
    def _indent_of(line: str) -> int:
        return len(line) - len(line.lstrip())
