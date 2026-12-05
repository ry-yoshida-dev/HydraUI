"""Edits of one save of a config file, checked against what the server allows."""

from __future__ import annotations

from collections.abc import Sequence

from .file_edit import FileEdit
from .file_edit_error import FileEditError
from .group_options import GroupOptions
from .reference_edit import ReferenceEdit
from .reference_key import ReferenceKey
from .reference_keyword import ReferenceKeyword
from .reference_operation import ReferenceOperation
from .scope import EditScope
from .yaml_content import YamlContent


class FileEditor:
    """
    Makes the edits of one save of a config file, refusing those the server does not allow.

    Edits are refused when the file changed since the client read it, when the edit
    scope does not allow them, or when they choose or include an option the group
    does not offer, which would leave the config unable to compose. With the
    ``VALUES`` scope, the edits must also leave the keys and references of the file
    as written, so a value set whole cannot add or remove keys inside it.

    Parameters
    ----------
    scope : EditScope
        Edits the server accepts.
    options : GroupOptions
        Options each config group offers.
    """

    def __init__(self, scope: EditScope, options: GroupOptions) -> None:
        self._scope: EditScope = scope
        self._options: GroupOptions = options

    def edited(self, path: str, text: str, revision: str, edits: Sequence[FileEdit | ReferenceEdit]) -> str:
        """
        Text of a file after edits, made in order.

        Parameters
        ----------
        path : str
            Path of the file relative to the config directory, such as ``detector/yolo.yaml``.
        text : str
            Text of the file as it now is.
        revision : str
            Revision of the text the edits were made on.
        edits : Sequence[FileEdit | ReferenceEdit]
            The edits.

        Returns
        -------
        str
            The new text.

        Raises
        ------
        FileEditError
            If the scope does not allow an edit, the file changed since
            ``revision``, an option is not one the group offers, or the edits do
            not fit the file.
        InvalidYamlError
            If the text is not YAML.
        """
        for edit in edits:
            if not self._scope.permits(edit):
                raise FileEditError(
                    f"the {self._scope.value} edit scope of this server does not allow {edit.operation.value}"
                )
        if YamlContent.revision_of(text) != revision:
            raise FileEditError("the file changed after it was read; open it again to see what it holds now")
        for edit in edits:
            if isinstance(edit, ReferenceEdit):
                self._check_option(path, edit)
        content: YamlContent = YamlContent(text)
        edited: str = content.edited(edits)
        if self._scope is EditScope.VALUES and YamlContent(edited).shape() != content.shape():
            raise FileEditError(
                f"the {self._scope.value} edit scope of this server keeps the keys of the file as written; "
                + "a value cannot add, remove or nest keys"
            )
        return edited

    def _check_option(self, path: str, edit: ReferenceEdit) -> None:
        if edit.option is None or edit.operation is ReferenceOperation.EXCLUDE:
            return
        # An optional entry may name an option that does not exist; Hydra then skips it.
        if edit.key is not None and ReferenceKeyword.OPTIONAL.value in edit.key.split()[:-1]:
            return
        group: str = ReferenceKey.of(edit.group).group_from(path)
        options: tuple[str, ...] = self._options.options_of(group)
        if edit.option not in options:
            offered: str = ", ".join(options) if options else "none"
            raise FileEditError(f"{edit.option} is not an option of {group}; it offers {offered}")
