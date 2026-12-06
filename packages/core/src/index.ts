// Session with the config server and the channel to it.
export { ConfigSession } from "./session/ConfigSession.js";
export { FileEditError } from "./session/FileEditError.js";
export { FileReadError, type FileReadFailure } from "./session/FileReadError.js";
export type { ProtocolProblem } from "./session/ProtocolProblem.js";
export type { RequestState } from "./session/RequestState.js";
export type { SessionSnapshot } from "./session/SessionSnapshot.js";
export type { ConfigSocket } from "./transport/ConfigSocket.js";
export type { ConfigTransport } from "./transport/ConfigTransport.js";
export type { ConnectionState } from "./session/ConnectionState.js";
export type { TransportState } from "./transport/TransportState.js";
export type { TransportListener } from "./transport/TransportListener.js";
export { WebSocketConfigTransport } from "./transport/WebSocketConfigTransport.js";
export type { WebSocketConfigTransportOptions } from "./transport/WebSocketConfigTransportOptions.js";
export type { Unsubscribe } from "./event/Unsubscribe.js";

// Messages of the protocol, for transports of other kinds.
export type { ClientMessage } from "./protocol/ClientMessage.js";
export { ProtocolError } from "./protocol/ProtocolError.js";
export type { ServerMessage } from "./protocol/ServerMessage.js";
export { ServerMessageParser } from "./protocol/ServerMessageParser.js";

// The composed config and what became of the values a file writes.
export type { ConfigDocument } from "./document/ConfigDocument.js";
export type { ConfigDependency } from "./document/ConfigDependency.js";
export type { ConfigField } from "./document/ConfigField.js";
export type { ConfigFile } from "./document/ConfigFile.js";
export type { ConfigGroup } from "./document/ConfigGroup.js";
export type { ConfigNode } from "./document/ConfigNode.js";
export type { ConfigSection } from "./document/ConfigSection.js";
export type { ConfigSource } from "./document/ConfigSource.js";
export type { DependencyLink } from "./document/DependencyLink.js";
export type { FinalOverride } from "./document/FinalOverride.js";
export type { FinalPlacement } from "./document/FinalPlacement.js";
export type { FinalValue } from "./document/FinalValue.js";
export type { FinalValues } from "./document/FinalValues.js";
export { finalValuesOf } from "./document/finalValuesOf.js";
export { labelSource } from "./document/labelSource.js";
export { linkDependencies } from "./document/linkDependencies.js";
export type { SourceLabel } from "./document/SourceLabel.js";
export type { ValueType } from "./document/ValueType.js";
export { buildFileTree } from "./files/buildFileTree.js";
export type { FileTreeNode } from "./files/FileTreeNode.js";

// Keys of a file and drafts of changes to them.
export type { ConfigFileContent } from "./content/ConfigFileContent.js";
export type { EditScope } from "./content/EditScope.js";
export type { EntryLayout } from "./content/EntryLayout.js";
export type { FileEntry } from "./content/FileEntry.js";
export type { FileMappingEntry } from "./content/FileMappingEntry.js";
export type { FileValueEntry } from "./content/FileValueEntry.js";
export { WRITABLE_ENTRY_TYPES, type ValueEntryType, type WritableEntryType } from "./content/ValueEntryType.js";
export { FileDraft } from "./drafts/FileDraft.js";
export { DraftRefusal, type DraftRefusalReason } from "./drafts/DraftRefusal.js";
export type { FileEdit, KeyPlacement } from "./drafts/FileEdit.js";
export type { UnsavableChange } from "./drafts/UnsavableChange.js";
export { checkNewKey } from "./content/checkNewKey.js";
export type { NewKeyProblem } from "./content/NewKeyProblem.js";

// Values typed into an editor and shown in it.
export { convertEntryValue } from "./content/convertEntryValue.js";
export type { EntryValueParseResult } from "./content/EntryValueParseResult.js";
export { fitsEntryType } from "./content/fitsEntryType.js";
export { formatEntryText } from "./content/formatEntryText.js";
export { formatListItem } from "./content/formatListItem.js";
export { inferEntryType } from "./content/inferEntryType.js";
export { isNonFiniteFloat, type NonFiniteFloat } from "./content/nonFiniteFloats.js";
export { hasOpenQuote, parseEntryValue, parseListItem } from "./content/parseEntryValue.js";
export { isInterpolation, isMissingValue, MISSING_VALUE } from "./yaml/untypedValues.js";
export { stepNumber } from "./content/stepNumber.js";
export { jsonEquals } from "./json/jsonEquals.js";
export type { JsonValue } from "./json/JsonValue.js";

// References of a file's defaults list and the folders it can refer to.
export type { ConfigReference } from "./references/ConfigReference.js";
export { DEFAULTS_KEY } from "./references/defaultsList.js";
export { referencesOf, withoutDefaults } from "./references/fileDefaults.js";
export type { ReferenceDestination } from "./references/ReferenceDestination.js";
export type { ReferenceEdit, ReferencePlacement } from "./references/ReferenceEdit.js";
export type { ReferenceFolder } from "./references/ReferenceFolder.js";
export { optionsByFolderOf, referenceFolderPathOf, referenceFoldersOf } from "./references/referenceFoldersOf.js";
export { checkReferenceKey } from "./references/referenceIdentityOf.js";
export type { ReferenceKeyProblem } from "./references/ReferenceKeyProblem.js";
export type { ReferenceTarget } from "./references/ReferenceTarget.js";
export { optionFileNameOf, optionFilePathOf } from "./references/optionFiles.js";

// Explanations of a file and its text split into lines.
export type { DocSection } from "./docs/DocSection.js";
export type { FileDoc } from "./docs/FileDoc.js";
export { parseFileDoc } from "./docs/parseFileDoc.js";
export { unmatchedDocSections } from "./docs/unmatchedDocSections.js";
export { splitYamlLines } from "./yaml/splitYamlLines.js";
export type { YamlLine } from "./yaml/YamlLine.js";
export type { YamlToken, YamlTokenKind } from "./yaml/YamlToken.js";
