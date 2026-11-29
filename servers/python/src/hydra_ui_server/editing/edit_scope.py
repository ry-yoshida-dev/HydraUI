"""Which edits a server allows."""

from __future__ import annotations

from enum import Enum

from .edit_operation import EditOperation
from .file_edit import FileEdit
from .reference_edit import ReferenceEdit
from .reference_operation import ReferenceOperation


class EditScope(Enum):
    """Which edits of the config files a server accepts."""

    FULL = "full"
    """Every edit: values, options, and adding and removing keys and references."""
    VALUES = "values"
    """Only setting the values of existing keys and choosing other options; the keys and references stay as written."""

    def permits(self, edit: FileEdit | ReferenceEdit) -> bool:
        """
        Whether an edit is allowed.

        Parameters
        ----------
        edit : FileEdit | ReferenceEdit
            Edit to check.

        Returns
        -------
        bool
            ``True`` if the edit is within the scope.
        """
        match self:
            case EditScope.FULL:
                return True
            case EditScope.VALUES:
                match edit:
                    case FileEdit():
                        return edit.operation is EditOperation.SET
                    case ReferenceEdit():
                        return edit.operation is ReferenceOperation.CHOOSE
