import { describeValue } from "@/domain/entries/describeValue.js";
import type { EditSummary } from "@/domain/history/EditSummary.js";
import type { ExplorerLabels } from "./ExplorerLabels.js";

/**
 * Japanese text of the config explorer.
 */
export const japaneseExplorerLabels: ExplorerLabels = {
  view: "表示",
  structure: "構造",
  structureDescription: "合成で読み込まれる設定を、それを defaults list に書いている設定の下に並べます",
  files: "ファイル",
  filesDescription: "設定ディレクトリのすべての YAML ファイル。今の設定で使われていないものは薄く表示します",

  inUse: "使用中",
  unused: "未使用",
  notAFile: "Structured config",
  notAFileDescription: "Python から登録された設定なので、表示できるファイルはありません",

  structureMap: "読み込まれている設定",
  zoomIn: "拡大",
  zoomOut: "縮小",
  zoomLevel: "表示倍率",
  fitMap: "全体を表示",
  dependencies: "依存関係",
  dependenciesDescription:
    "ほかのファイルの値を ${...} で読んでいる関係を矢印で表示します。選んだファイルが読んでいる先はオレンジ、選んだファイルを読んでいる側は緑で示します",
  fileTree: "設定ディレクトリ",
  expand: (name: string) => `${name} を開く`,
  collapse: (name: string) => `${name} を閉じる`,
  noFiles: "設定ディレクトリに YAML ファイルがありません。",

  fileText: "ファイルの中身",
  noFileChosen: "ファイルを選ぶと中身が表示されます。",
  loadingFile: "ファイルを読み込んでいます…",
  readFailed: (message: string) => `ファイルを読み込めませんでした: ${message}`,
  emptyFile: "空のファイルです。",

  editorView: "表示",
  formView: "フォーム",
  formViewDescription: "キーと値を入力欄で編集します",
  textView: "YAML",
  textViewDescription: "ファイルの中身をそのまま表示します",
  back: (name: string) => `${name} に戻る`,
  nothingToGoBackTo: "戻る先がありません",
  jumpTo: (name: string) => `${name}（ほかの階層へ移動）`,
  deleteSelected: (count: number) => (count === 0 ? "削除する項目にチェックを入れてください" : `選択した ${count} 件を削除`),
  selectEntry: (key: string) => `${key} を選択`,
  entryCount: (count: number) => `${count}項目`,
  openMapping: (key: string) => `${key} を開く`,
  emptyMapping: "まだ項目がありません。",
  notEditable: "この値はフォームでは編集できません。YAML 表示で確認できます",
  stepHint: "↑↓ で増減（Shift で 10 倍）",
  invalidValue: {
    integer: "整数を入力してください",
    float: "数値を入力してください",
    boolean: "true か false を入力してください",
    string: "文字列を入力してください",
    null: "null には値を入力できません",
    list: "カンマ区切りで入力してください（[ ] で囲んでも可。カンマを含む文字列は引用符で囲む）",
  },
  addEntry: "項目を追加",
  keysFixed: "このサーバーでは値だけを変更できます。ここでキーの追加や削除はできません。",
  addKind: "追加のしかた",
  addKindNew: "新規作成",
  addKindReference: "参照",
  referenceOnlyAtTop: "参照はファイルの一番上の階層でだけ追加できます",
  referenceFolder: "フォルダ",
  referenceFile: "ファイル",
  noReferenceFolders: "このファイルの隣に、YAML ファイルを含むフォルダがありません。",
  referenceDestination: "記入のしかた",
  referenceUnderKey: (key: string) => `${key}: の中に記入する`,
  referenceHere: (fileName: string) => `キーを作らず、${fileName} に直接記入する`,
  referenceGlobal: "キーを作らず、設定全体の一番上に直接記入する",
  referenceKeyProblems: {
    empty: "キーを入力してください",
    invalid: "キーには . [ ] @ と空白を使えません",
    duplicate: "同じ名前のキーや参照がこのファイルにすでにあります",
    reserved: "_here_ と _global_ はキーにできません。下の「キーを作らず」から選んでください",
  },
  referenceResult: "設定全体での結果",
  referenceResultLoading: "読み込み中…",
  referenceResultFailed: (message: string) => `ファイルを読み込めませんでした: ${message}`,
  referenceClashes: { fileWins: "このファイルの値を使用", alsoAtTop: "同じキーあり" },
  referenceSameAtTop: "このファイルが設定の一番上なので、「直接記入する」2つは同じ結果になります。",
  referenceFileNotLoaded: "今の構成ではこのファイルが読み込まれていないため、このファイルの階層から表示しています。",
  referenceOption: (key: string) => `${key} の参照先`,
  openReference: (file: string) => `${file} を開く`,
  severalOptions: (options: readonly string[]) =>
    `複数のファイル（${options.map((option: string) => `${option}.yaml`).join("、")}）を選んでいます。ファイルで直接変更してください。`,
  newKey: "キー",
  newType: "型",
  newValue: "値",
  typeNames: { string: "str", integer: "int", float: "float", boolean: "bool", list: "list", null: "null", mapping: "dict" },
  valuePlaceholders: {
    string: "文字",
    integer: "10",
    float: "0.5",
    boolean: "true か false",
    list: "a, b, c",
    null: "値はありません",
    mapping: "中身はあとから追加します",
  },
  keyProblems: {
    empty: "キーを入力してください",
    invalid: "キーには . [ ] と前後の空白を使えません",
    duplicate: "同じキーがこの階層にすでにあります",
  },
  add: "追加",
  cancel: "キャンセル",
  addListItem: (key: string) => `${key} に追加`,
  invalidListItem: "引用符を閉じるか、値を 1 つ入力してください（整数は ±9007199254740991 まで）",
  removeListItem: (item: string) => `${item} を削除`,
  confirmDeleteTitle: (count: number) => `${count} 件の項目を削除しますか？`,
  confirmDeleteBody: "入れ子の項目は中身ごと消えます。ファイルからすぐに削除されます。",
  confirmDelete: "削除",
  saveFailed: (message: string) => `保存できませんでした: ${message}`,
  retrySave: "もう一度保存",
  discardAndReload: "変更を破棄して再読み込み",
  savedTextNote: "ファイルの中身です。",
  notAMapping: "このファイルは最上位がキーの並びではないため、フォームでは編集できません。",

  connecting: "設定サーバーに接続しています…",
  disconnected: "設定サーバーに接続できません。再接続しています…",
  waitingForServer: "設定を待っています…",
  renderFailed: "設定を表示できませんでした。",
  connected: "設定サーバーに接続しています",
  disconnectedNotice: (retryInSeconds: number) => `設定サーバーとの接続が切れました。${retryInSeconds} 秒後に再接続します。`,

  filter: "絞り込み",
  filterTooltip: "ファイルとキーを絞り込む（⌘F / Ctrl+F）",
  filterPlaceholder: "ファイルとキーを絞り込む",
  closeFilter: "閉じる",
  shownCount: (shown: number, total: number) => `${total} 件中 ${shown} 件を表示`,
  noMatchingKeys: (query: string) => `この階層に「${query}」に一致するキーはありません。`,
  noMatchingFiles: (query: string) => `「${query}」に一致するファイルはありません。`,

  undo: "元に戻す",
  undoTooltip: (change: string | undefined) =>
    change === undefined ? "元に戻す（⌘Z / Ctrl+Z）\n元に戻す変更はありません" : `元に戻す（⌘Z / Ctrl+Z）\n${change}`,
  redo: "やり直す",
  redoTooltip: (change: string | undefined) =>
    change === undefined ? "やり直す（⇧⌘Z / Ctrl+Y）\nやり直す変更はありません" : `やり直す（⇧⌘Z / Ctrl+Y）\n${change}`,
  undoHistory: "変更の履歴",
  undoCount: (count: number) => `${count} 件の変更を元に戻す`,
  editSummary: (summary: EditSummary) => {
    switch (summary.kind) {
      case "value":
        return `${summary.key}: ${summary.before === undefined ? "" : `${describeValue(summary.before)} → `}${describeValue(summary.after)}`;
      case "option":
        return `${summary.name}: ${summary.before === undefined ? "" : `${summary.before} → `}${summary.after}`;
      case "added":
        return `${summary.key} を追加`;
      case "removed":
        return `${summary.keys.join(", ")} を削除`;
      case "several":
        return `${summary.count} 件の変更`;
      default: {
        const unreachable: never = summary;
        throw new TypeError(`Unknown change: ${JSON.stringify(unreachable)}`);
      }
    }
  },
  changeInFile: (change: string, path: string) => `${change} · ${path}`,
  historyChangedElsewhere: (path: string) => `${path} が他で変更されたため、このファイルの変更は戻せなくなりました。`,
  cannotUndo: (path: string, keys: readonly string[]) =>
    `${path} の変更を元に戻せませんでした: ${keys.join(", ")} はここから書き戻せません。ファイルで直接変更してください。`,
  cannotRedo: (path: string, keys: readonly string[]) =>
    `${path} の変更をやり直せませんでした: ${keys.join(", ")} はここから書き戻せません。ファイルで直接変更してください。`,
  undoFailed: (message: string) => `元に戻せませんでした: ${message}`,
  redoFailed: (message: string) => `やり直せませんでした: ${message}`,
  changeRefused: (message: string) => `この変更はできません: ${message}`,
  dismiss: "閉じる",

  openDoc: (name: string) => `${name} の説明`,
  docPane: "説明",
  closeDoc: "説明を閉じる",
  showDoc: "説明を広げる",
  hideDoc: "説明をしまう",
  backToKeys: (fileName: string) => `${fileName} に戻る`,
  noKeyDoc: (key: string) => `${key} には説明がありません。`,
  noFileDoc: "このファイル全体の説明はありません。",
  unmatchedDocSections: (headings: readonly string[]) =>
    `どのキーにも当たらないため表示されない見出し: ${headings.map((heading: string) => `## ${heading}`).join("、")}`,
  changedElsewhere: "ファイルが変更されました。",
  changedElsewhereWithDraft: "ファイルが変更されました。未保存の編集と競合しています。",
  removedElsewhere: "ファイルが削除または移動されました。",
  readAgain: "再読み込み",
  loadLatestDiscardingDraft: "破棄して再読み込み",
  moreChangedLines: (count: number) => `他 ${count} 行`,
};
