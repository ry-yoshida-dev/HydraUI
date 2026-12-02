# @hydra-ui/web

## Overview

React DOM parts of HydraUI, meant to sit in a narrow column beside the view they configure. Each part works on its
own with the data it is given, and `ConfigExplorer` puts them together for a session:

| Part | Shows |
|------|-------|
| `ConfigExplorer` | The map or the tree below, switched in its header, and the file picked in either in `ConfigFileEditor`, with one undo and redo history for every file |
| `ConfigStructureMap` | The configs a composition loads: the primary config on top, each config its defaults list loads below, and the configs those load in turn to the right. It zooms and pans, and can draw an arrow wherever one config reads a value another wrote |
| `ConfigFileTree` | Every YAML file of the config directory by directory, the ones the current config does not use dimmed |
| `ConfigFileEditor` | One file as a form, a level of keys at a time: values edited by type, keys added at the end of a level or checked and deleted, each change saved to the file as it is made. Where the server lets only values be changed, adding and deleting stay in place, disabled, saying why. At the top of a file, the configs its defaults list refers to are keys showing the file referred to, switched within its folder; a reference is added by picking a folder and a file. Its YAML view shows the file as written. Keys and files the server has explanations of carry a button opening them, under the row, beside the panel, in place of the keys or in the editor's lower half, as the application chooses |
| `ConfigFileView` | One file as it is written, with line numbers, nesting guides and token colors |

The hooks connect them to a config server: `useConfigSession` opens a session while mounted, `useSessionSnapshot`
follows its state, `useConfigFile` and `useConfigFileText` read a file through it, and `useEditHistory` keeps one undo
and redo history for the editors handed its `recorder`.

The text is in English or Japanese, chosen from the browser's language unless given. The parts are drawn in a light scheme
and are themed through `--hui-*` custom properties on their `hui-part` root.

## Components

| Component | Responsibility |
|-----------|----------------|
| [src](src/README.md) | Sources; [src/index.ts](src/index.ts) is the public API |

## Examples

The explorer for a session; `token` is the access token the config server was started with:

```tsx
function Panel({ token }: { readonly token: string }): ReactElement {
  const session: ConfigSession = useConfigSession({ url: `ws://localhost:8766/?token=${token}` });
  return <ConfigExplorer session={session} language="ja" style={{ width: 380, height: "100%" }} />;
}
```

Explanations open beside the explorer unless the application chooses another place:

```tsx
<ConfigExplorer session={session} docPlacement="split" />
```

| `docPlacement` | Opens the explanation |
|----------------|-----------------------|
| `beside` (default) | Next to the panel, over the application's view, on the side with more room |
| `inline` | Under the key's row |
| `page` | In place of the keys, with a button back |
| `split` | In the lower half of the editor, following the key last focused |

An editor used on its own undoes its saves when it is given a history's recorder:

```tsx
function Editor({ session, path }: { readonly session: ConfigSession; readonly path: string }): ReactElement {
  const history: EditHistoryHandle = useEditHistory(session, () => undefined);
  return (
    <>
      <button type="button" onClick={() => history.undo()} disabled={history.undoSteps.length === 0}>
        Undo
      </button>
      <ConfigFileEditor session={session} path={path} recorder={history.recorder} />
    </>
  );
}
```

The parts alone, such as the file tree beside the file chosen in it:

```tsx
function Files({ session }: { readonly session: ConfigSession }): ReactElement {
  const snapshot: SessionSnapshot = useSessionSnapshot(session);
  const [file, setFile] = useState<string | undefined>(undefined);
  const text: FileText = useConfigFileText(session, file);
  return (
    <>
      {snapshot.document && <ConfigFileTree files={snapshot.document.files} selectedFile={file} onSelectFile={setFile} />}
      <ConfigFileView path={file} text={text} />
    </>
  );
}
```
