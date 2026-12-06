// Parts, each usable on its own, and their props.
export { ConfigExplorer } from "@/features/explorer/ConfigExplorer.js";
export type { ConfigExplorerProps } from "@/features/explorer/ConfigExplorerProps.js";
export { ConfigStructureMap } from "@/features/structure/ConfigStructureMap.js";
export type { ConfigStructureMapProps } from "@/features/structure/ConfigStructureMapProps.js";
export { ConfigFileTree } from "@/features/files/ConfigFileTree.js";
export type { ConfigFileTreeProps } from "@/features/files/ConfigFileTreeProps.js";
export { ConfigFileEditor } from "@/features/editor/ConfigFileEditor.js";
export type { ConfigFileEditorProps } from "@/features/editor/ConfigFileEditorProps.js";
export { ConfigFileView } from "@/features/source/ConfigFileView.js";
export type { ConfigFileViewProps } from "@/features/source/ConfigFileViewProps.js";

// Hooks connecting the parts to a config server.
export { useConfigSession } from "@/behaviors/session/useConfigSession.js";
export type { ConfigSessionOptions } from "@/behaviors/session/ConfigSessionOptions.js";
export { useSessionSnapshot } from "@/behaviors/session/useSessionSnapshot.js";
export { useConfigFile } from "@/behaviors/files/useConfigFile.js";
export type { ConfigFileHandle } from "@/behaviors/files/ConfigFileHandle.js";
export type { ConfigFileOptions } from "@/behaviors/files/ConfigFileOptions.js";
export { useConfigFileText } from "@/behaviors/files/useConfigFileText.js";
export { useEditHistory } from "@/behaviors/history/useEditHistory.js";
export type { EditHistoryHandle } from "@/behaviors/history/EditHistoryHandle.js";

// Text in each language.
export { detectLanguage, type Language } from "@/domain/labels/Language.js";
export type { ExplorerLabels } from "@/domain/labels/ExplorerLabels.js";
export { englishExplorerLabels } from "@/domain/labels/englishExplorerLabels.js";
export { japaneseExplorerLabels } from "@/domain/labels/japaneseExplorerLabels.js";
export { explorerLabelsOf } from "@/domain/labels/explorerLabelsOf.js";

// Types the parts and hooks take or give.
export type { ExplorerView } from "@/features/explorer/ExplorerView.js";
export type { EditorView } from "@/features/editor/EditorView.js";
export type { DocPlacement } from "@/domain/docs/DocPlacement.js";
export type { ReadProgress } from "@/domain/files/ReadProgress.js";
export type { EditRecorder } from "@/state/EditRecorder.js";
export type { HistoryProblem } from "@/domain/history/HistoryProblem.js";
export type { EditStep } from "@/domain/history/EditStep.js";
export type { EditSummary } from "@/domain/history/EditSummary.js";
export type { EditSummaryWords } from "@/domain/history/EditSummaryWords.js";
