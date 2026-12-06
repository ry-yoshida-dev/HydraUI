# Config protocol

The browser and the config server exchange JSON text messages over one WebSocket. The server answers each request on
the connection that sent it. The WebSocket URL carries the server's
access token as the `token` query parameter (see [Security](#security)).

## Client messages

```json
{ "type": "compose", "requestId": 1 }
{ "type": "read", "requestId": 3, "path": "detector/yolo.yaml" }
{
  "type": "edit",
  "requestId": 4,
  "path": "detector/yolo.yaml",
  "revision": "9f86d081…",
  "edits": [
    { "op": "set", "key": ["thresholds", "score"], "type": "float", "value": 0.3 },
    { "op": "add", "key": ["augment"], "type": "mapping" },
    { "op": "add", "key": ["augment", "flip"], "type": "boolean", "value": true, "comment": "mirror frames",
      "commentSpacing": 2, "leadingComments": ["# Horizontal flips"] },
    { "op": "add", "key": ["ratio"], "type": "other", "value": [4, 3], "before": "thresholds" },
    { "op": "remove", "key": ["max_detections"] },
    { "op": "choose", "group": "backbone", "option": "resnet" },
    { "op": "include", "group": "neck", "option": "fpn", "key": "optional neck", "before": "head" },
    { "op": "include", "group": "db", "option": "mysql", "after": "_self_", "leadingComments": ["# Results"] }
  ]
}
```

`requestId` is an integer chosen by the client and echoed in the answer. `compose` composes the primary config again
from the files as they now are, as the application would without command line overrides; the composed config always
reflects the files as written. `read` asks
for the text of a YAML file of the config directory, by a path the document's `files` list; any other path is answered
with `failed`.

`edit` changes a file and saves it at once. `revision` is the one of the `file` message the edits were made on; if the
file changed since, nothing is written and the request fails, as it does when another program changes the file while
the edit is being saved. `edits` must not be empty. Edits are made in order, each
on the file as the earlier ones leave it, and either all are saved or none:

| `op` | Does | `type` and `value` | `before`, `comment`, `commentSpacing` and `leadingComments` |
|------|------|--------------------|-------------------------------------------------------------|
| `set` | Replaces the value of an existing key that does not hold keys | Required | Not allowed |
| `add` | Adds a key at the end of its mapping, or before the sibling key `before` names; its parent keys must exist, so add a mapping before the keys inside it | Required; `mapping` adds an empty mapping and takes no value | Optional, see below; `after` is not allowed |
| `remove` | Removes a key and everything under it | Ignored | Not allowed |

An `add` may say where the key goes and how it is commented, so that undoing a `remove` writes the key back as it was:

| Member | Meaning |
|--------|---------|
| `before` | Key of the same mapping the new key goes just before; absent, it goes at the end |
| `comment` | Text of the comment at the end of the key's line, one non-empty line without `#`; written `# text` |
| `commentSpacing` | Spaces between the value and the `#` of `comment`, an integer from 1 to 200; only with `comment`, 2 when absent |
| `leadingComments` | Comment lines written directly above the key, at its indentation: each the line as written after its indentation, starting with `#`, such as `"# lowest score kept"` |

A comment, and each line of `leadingComments`, holds no line break: none of `\n`, `\r`, U+0085, U+2028 and U+2029,
which YAML readers break lines at, nor any other character Python's `str.splitlines` breaks at, such as `\v` or `\f`.

The top-level `defaults` key is never set, added or removed: edits of the defaults list name a reference, an entry
`group: option`, by `group`, the entry's key (`source`, `sink@output`), instead of by `key`. A reference is found by its
group and package whatever keywords it is written with, so `db` names `- optional db: mysql` and
`- override db: mysql` alike, while `db` and `db@backup` are two references:

| `op` | Does | `option` | `key`, `before`, `after` and `leadingComments` |
|------|------|----------|------------------------------------------------|
| `choose` | Replaces the option of a reference in the list; a reference selecting several options, as `- server/db: [mysql, sqlite]`, cannot be chosen and the request fails | Required | Not allowed |
| `include` | Adds a reference to the list just before the entry `before` names or just after the one `after` names, or with neither just before `_self_`, or at the end of a list without `_self_`; an empty `defaults:` is replaced where it is written by a new list, and a file without a defaults list gets one at its top below the file's leading comments, each ending with `_self_` so that the file's own keys still come last | Required | Optional: `key` is the entry's key with its keywords, such as `optional neck` or `override db@backup`, naming the same reference as `group`, and `group` is written when it is absent; `before` or `after`, not both, names an entry of the list the way `group` does, or `_self_`; `leadingComments` are comment lines written directly above the entry, as for `add` |
| `exclude` | Removes a reference from the list | Ignored | Not allowed |

The option a `choose` or `include` writes must be one the group offers, as Hydra finds them, so that the config still
composes; otherwise the request fails. The group is the reference's group relative to the directory of the file, as
Hydra reads it: `backbone` in `detector/yolo.yaml` is `detector/backbone`, and a leading `/` makes it absolute. An
`include` whose `key` has the `optional` keyword may name an option that does not exist, since Hydra then skips it.

A server started with the `values` edit scope accepts only `set`, of any type `other` included, and `choose`, so the
keys and references of each file stay as written; a request with any other edit fails and nothing is saved. A `set`
there must also leave the keys as written: a value cannot turn into a mapping or a list of mappings, nor change the
keys of the mappings it holds, and such a request fails too. Nor may a `set` there write an interpolation, a string
holding `${`, that the value it replaces did not already hold, since composing resolves it and sends the result to the
browser (see [Security](#security)); a value may keep the interpolations it holds. A server
with the `full` scope accepts all of them. The `file` message names the scope in `editScope`.

`key` lists the keys from the top of the file to the edited one. `type` is one of the entry types below, or
`mapping` for an `add` of a key holding keys, and `value`
must be of that type: a whole number for `integer`, any finite number or one of the strings `"NaN"`, `"Infinity"` and
`"-Infinity"` for `float`, written `.nan`, `.inf` and `-.inf`, an array of scalars for `list`, and any JSON value for
`other`, written as YAML with objects as mappings and arrays as lists, inline if the value it replaces was written
inline. Hydra reads files as YAML 1.1, where plain `yes`, `off` or `1:30` are a boolean and a number, so strings, keys
and options it would read as another type are written in single quotes. The file keeps its comments, key order, quoting and indentation; only the edited lines
change. Comment lines stay with what they describe, the line below them: a removed key or reference takes the comment
lines right above it at its indentation and leaves the ones below it, and an added one goes right after the last line of
content before its place, above the comment lines of the key or entry that follows, such as those above `_self_`. The
comment lines a `remove` or `exclude` takes are the ones a client sends back as `leadingComments` to undo it, as the
`layout` of each entry of the `file` message gives them: the lines right above the key's or entry's first line, one after another,
at its indentation and starting with `#`, except the comment and blank lines that open the file, which stay. Inside a
list written inline, a mapping of one key is written `{a: 1}`, unless the file writes such mappings as `a: 1`. The
application reads the saved files itself; the server hands it nothing.

## Server messages

| `type` | `requestId` | Other members | Sent |
|--------|-------------|---------------|------|
| `composed` | Request answered, or `null` | `document` | To the client that sent `compose`, and to a client when it connects (`null`), composed from the files as they now are |
| `composeFailed` | Absent | `message` | To a client when it connects, in place of `composed`, when the files do not compose or composing fails unexpectedly |
| `file` | Request answered | `path`, `text`, `revision`, `entries`, `editScope`, and `doc` in answers to `read` | To the client that sent `read` or `edit`, with the file as it now is; the answer to an `edit` leaves out `doc`, which edits do not change, so the client keeps the one it read |
| `changed` | `null` | `paths` | To every client when YAML files of the config directory were added, removed or changed by another client or another program; not to the client whose edit made the change |
| `failed` | Request answered, or `null` if the server could not read the message or tell which request it is | `message` | To the client that sent the request, including when the server fails unexpectedly; a `compose` request whose files do not compose is answered with `failed` too |

## Document

```json
{
  "groups": [{ "path": "model", "options": ["resnet", "vit"], "selected": "vit" }],
  "root": { "kind": "section", "key": "", "path": "", "children": [] },
  "sources": {
    "configPath": "config",
    "file": "config.yaml",
    "group": null,
    "package": "",
    "children": [{ "configPath": "model/vit", "file": "model/vit.yaml", "group": "model", "package": "model", "children": [] }]
  },
  "files": [
    { "path": "config.yaml", "isInUse": true },
    { "path": "model/resnet.yaml", "isInUse": false },
    { "path": "model/vit.yaml", "isInUse": true }
  ],
  "dependencies": [
    { "configPath": "model/vit", "targetConfigPath": "config", "key": "model.width", "targetKey": "width" }
  ]
}
```

| Member | Meaning |
|--------|---------|
| `groups` | Every top-level group and the nested groups in use, sorted by key; a group placed under another package is listed once per package as `group@package` instead of by its path. `selected` is the option the files choose, `null` for groups not in use |
| `root` | Composed config without the `hydra` node |
| `sources` | The primary config, with every config loaded through a defaults list nested under the config listing it |
| `files` | Every YAML file of the config directory, sorted by path, outside its `hydra` directory |
| `dependencies` | Interpolations through which one loaded config reads a value another loaded config wrote |

Nodes of `root` are sections or fields. A section is `{ "kind": "section", "key", "path", "children" }`; the root has
the empty key and path. A field is:

| Member | Meaning |
|--------|---------|
| `kind` | `"field"` |
| `key`, `path` | Last key and dotted path |
| `writer` | Config path of the loaded config that wrote the value, as in `sources`; `null` if none did, as for a value only a structured config sets |
| `type` | `integer`, `float`, `boolean`, `string`, `enum`, `list` or `any` (null, missing, or a mapping an interpolation resolves to) |
| `value` | Resolved value, interpolations inside lists included; `null` if missing or unresolvable. Non-finite floats are `"NaN"`, `"Infinity"` and `"-Infinity"`. |
| `choices` | Member names of an `enum` field; absent otherwise |
| `interpolation` | Expression the value comes from, if any |
| `interpolationTargets` | With `interpolation`: dotted paths it reads, each once in the order written, found as for `dependencies` and with relative ones such as `${..size}` read from the field's path; empty for one reading no key, such as a resolver call |
| `resolutionError` | Why the interpolation, or one inside the list, could not be resolved, if it could not |
| `isMissing` | `true` for `???` values; absent otherwise |

Keys that are neither strings nor integers cannot be overridden and are left out.

A source is:

| Member | Meaning |
|--------|---------|
| `configPath` | Config path without extension, such as `detector/backbone/cspdarknet` |
| `file` | Its YAML file relative to the config directory; `null` for a config found elsewhere, such as a structured config |
| `group` | Group the config is an option of, such as `detector/backbone`; `null` at the top of the config directory |
| `package` | Dotted config path its content is merged at, such as `output` for a `sink` option placed there; empty for the root |
| `children` | Sources its defaults list loads, in Hydra's order |

A dependency is:

| Member | Meaning |
|--------|---------|
| `configPath` | Config holding the interpolation, as in `sources` |
| `targetConfigPath` | Config that wrote the value read |
| `key` | Dotted path of the interpolated value in the composed config |
| `targetKey` | Dotted path the interpolation reads |

The config that wrote a key, a field's `writer` as well as a dependency's configs, is the last file setting it as Hydra
merges the loaded files at their packages; structured configs write none. A key inside a list was written by the file
writing the list. Node interpolations count wherever they appear, inside resolver arguments too, as does the key
`oc.select` reads. Interpolations reading a value from the config holding them are left out, and each dependency is
listed once.

A file is `{ "path", "isInUse" }`: its path relative to the config directory with `/` separators, and whether the
composition loads it. Files that exist but are not loaded, such as the options not chosen or the options of a group
the chosen options do not use, have `isInUse` false.

## File entries

`revision` fingerprints the text, to send back with edits. `editScope` is `full` or `values`, the edits the server
accepts (see [Client messages](#client-messages)). `doc` is the Markdown explaining the file (see
[Explanations](#explanations)), or `null` if it has none; it is absent from the answer to an `edit`. `entries` lists the keys of the file in the order written,
or is `null` when the top of the file is not a mapping, so the file cannot be edited key by key. An entry is either:

```json
{ "key": "thresholds", "kind": "mapping", "comment": null, "entries": [] }
{ "key": "score", "kind": "value", "type": "float", "value": 0.25, "comment": "lowest score kept",
  "layout": { "leadingComments": ["# Scores"], "commentSpacing": 2 } }
```

| Member | Meaning |
|--------|---------|
| `key` | Key as written |
| `comment` | Comment at the end of the key's line, without `#`; `null` if none |
| `entries` | Keys of a mapping |
| `type` | `integer`, `float`, `boolean`, `string`, `null`, `list` (a list of finite scalars) or `other` (anything else, such as a defaults list or a list of mappings), as Hydra reads the value: `flag: yes` is a `boolean` |
| `value` | Value as written: interpolations and `???` stay strings, `other` values are plain JSON, and non-finite floats are `"NaN"`, `"Infinity"` and `"-Infinity"`, which a `float` edit takes back; inside `other` values they read back as strings |
| `layout` | How the key is written beyond its value, so that a key removed, or a reference excluded, can be added back as it was; absent for a key without lines of its own, as inside an inline mapping or merged in with `<<` |

A layout is:

| Member | Meaning |
|--------|---------|
| `leadingComments` | Comment lines right above the key, at its indentation, each as written after the indentation with its `#`; never the comment lines opening the file |
| `commentSpacing` | Spaces before the `#` of `comment` when it is written on the key's line; `null` otherwise |
| `itemLeadingComments` | Only on the top-level `defaults` key: for each entry `- group: option` of the list, in the order written, `{ "identity", "leadingComments" }`, its key without keywords such as `sink@output` and the comment lines right above its `-`, at the indentation of the `-`; absent when there are none |

## Explanations

A server started with a docs directory explains each YAML file by the Markdown file of the same path there:
`detector/yolo.md` explains `detector/yolo.yaml`. Images the Markdown refers to by relative paths inside the docs
directory are sent embedded as `data:` URLs, written inline (`![alt](path)`), by reference (`![alt][label]` with a
`[label]: path` definition) or as HTML (`<img src="path">`, quoted or not), with percent-encoded paths decoded; other
paths, and everything inside code blocks and code spans, are left as written. The explanation is read again only after
its Markdown file or one of its images changes.

The client splits the text by its level-2 headings, written `## key` or as a line underlined with `---`. Text before the
first one explains the file, and a level-1 heading (`# title`, or a line underlined with `===`) after a key's text ends
it and starts more about the file. Headings inside fenced code blocks are text; a fence of three or more backticks or
tildes closes only on a line holding nothing but a fence of the same character at least as long, and a backtick fence's
opening line holds no other backtick. A heading names the key it explains by its path from the top of the file, joined
with `.`, or by the key of a reference of the defaults list; written in a code span, the rest of the heading is the
key's title:

```markdown
# YOLO detector
Explains the file.

## `thresholds.iou` Overlap at which candidates count as one object
Explains `iou` inside `thresholds`.

## backbone
Explains the `backbone` reference.
```

## Security

Browsers let any page open a WebSocket to `localhost`, and the server edits files, so it admits only clients that pass
its access token as the `token` query parameter (`ws://localhost:8766/?token=...`); others get HTTP 401. The
application either hands the server a token it also gives to the page, or reads the one the server generates; the
server prints the URL pages connect to at start, with the token only if it generated it. The
server also accepts only the origins it is given; by default pages served from this machine and clients that send no
`Origin` header.

The composed config resolves interpolations, so whoever holds the token reads what they resolve to. With the `full` edit
scope, a client can write an interpolation such as `${oc.env:API_KEY}` into a file and read the server's environment
in the next composition; hand that scope's token only to people who may read it. The `values` scope refuses
interpolations a value did not already hold.
