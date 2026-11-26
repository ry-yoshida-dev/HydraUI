# @hydra-ui/web

## Overview

React DOM parts of HydraUI, meant to sit in a narrow column beside the view they configure. Each part works on its
own with the data it is given, and `ConfigExplorer` puts them together for a session:

| Part | Shows |
|------|-------|
| `ConfigStructureMap` | The configs a composition loads: the primary config on top, each config its defaults list loads below, and the configs those load in turn to the right. Each box tells the group's directory, the file, and where the content goes when the directory does not |
| `ConfigFileTree` | Every YAML file of the config directory by directory. Files and directories the current config uses carry a filled dot; the ones that exist but are not used are dimmed with a hollow dot |
| `ConfigFileEditor` | One file as a form, a level of keys at a time: values edited by type, keys added at the end of a level or checked and deleted after a confirmation, the levels above reached from the title, and the edits saved to the file. Its YAML view shows the file as saved |
| `ConfigFileView` | One file as it is written, with line numbers, nesting guides and token colors, and whether the current config uses it |
| `ConfigExplorer` | The map or the tree above, switched in its header, and the file picked in either below, in `ConfigFileEditor` |

The text is in English or Japanese, chosen from the browser's language unless given. The parts follow the system light
or dark scheme and are themed through `--hui-*` custom properties on their `hui-part` root. `ConfigPanel`, the editing
panel of the earlier design, is still exported.

## Components

| Component | Responsibility |
|-----------|----------------|
| [src/explorer](src/explorer) | `ConfigExplorer`: the parts below in one column |
| [src/structure](src/structure) | `ConfigStructureMap` and its branches and boxes |
| [src/files](src/files) | `ConfigFileTree` and its rows |
| [src/editor](src/editor) | `ConfigFileEditor`, its rows, controls, add form, delete confirmation and save bar |
| [src/source](src/source) | `ConfigFileView` and the YAML lines |
| [src/panel](src/panel) | `ConfigPanel`, connection indicator, apply bar and command line |
| [src/labels](src/labels) | English and Japanese text |
| [src/sheet](src/sheet) | Sections and fields of `ConfigPanel` |
| [src/fields](src/fields) | Editors per value type |
| [src/controls](src/controls) | Icon button, switch, segmented control, popup menu and tooltip layer |
| [src/hooks](src/hooks) | `useConfigSession`, `useSessionSnapshot`, `useConfigFileText` and hooks of `ConfigPanel` |
| [src/icons](src/icons) | Line glyphs |
| [src/styles](src/styles) | Style sheets and their injection |

## Examples

```tsx
const session = useConfigSession({ url: "ws://localhost:8766" });

<ConfigExplorer session={session} language="ja" style={{ width: 380, height: "100%" }} />;
```

The parts alone, such as the file tree beside a file chosen in it:

```tsx
const snapshot = useSessionSnapshot(session);
const [file, setFile] = useState<string>();
const text = useConfigFileText(session, file);

{snapshot.applied && <ConfigFileTree files={snapshot.applied.files} selectedFile={file} onSelectFile={setFile} />}
<ConfigFileView path={file} text={text} />;
```
