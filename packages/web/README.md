# @hydra-ui/web

## Overview

React DOM parts of HydraUI, meant to sit in a narrow column beside the view they configure. Each part works on its
own with the data it is given, and `ConfigExplorer` puts them together for a session:

| Part | Shows |
|------|-------|
| `ConfigExplorer` | The map or the tree below, switched in its header, and the file picked in either in `ConfigFileEditor`, with one undo and redo history for every file |
| `ConfigStructureMap` | The configs a composition loads, as a map that zooms and pans, with the values one config reads from another drawn as arrows |
| `ConfigFileTree` | Every YAML file of the config directory by directory, telling the files the current config uses from the rest |
| `ConfigFileEditor` | One file as a form, a level of keys at a time, saving each change to the file as it is made, with the configs its defaults list refers to as keys; its YAML view shows the file as written, and explanations of keys open where the application chooses |
| `ConfigFileView` | One file as it is written |

The hooks connect them to a config server: `useConfigSession` opens a session while mounted, `useSessionSnapshot`
follows its state, `useConfigFile` and `useConfigFileText` read a file through it, and `useEditHistory` keeps one undo
and redo history for the editors handed its `recorder`.

The text is in English (`englishExplorerLabels`) or Japanese (`japaneseExplorerLabels`), chosen by `detectLanguage`
from the browser's language unless given; `explorerLabelsOf` gives a language's text with entries replaced.

## Components

| Component | Responsibility |
|-----------|----------------|
| [src](src/README.md) | Sources; [src/index.ts](src/index.ts) is the public API |
| [package.json](package.json) | Package metadata, dependencies and the build, type check, lint and test scripts |
| [tsconfig.json](tsconfig.json) | TypeScript settings for type checking the sources and tests |
| [tsconfig.build.json](tsconfig.build.json) | TypeScript settings for building `dist` from the sources, without the tests |
| [LICENSE](LICENSE) | The repository's license, shipped in the package |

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
  const text: ReadProgress<string> = useConfigFileText(session, file);
  return (
    <>
      {snapshot.document && <ConfigFileTree files={snapshot.document.files} selectedFile={file} onSelectFile={setFile} />}
      <ConfigFileView path={file} text={text} />
    </>
  );
}
```
