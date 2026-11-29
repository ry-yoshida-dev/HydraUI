# Config protocol

The browser and the config server exchange JSON text messages over one WebSocket. The server answers each request on
the connection that sent it, except `applied`, which goes to every connection. The WebSocket URL carries the server's
access token as the `token` query parameter (see [Security](#security)).

## Selection

A selection lists edits relative to the defaults of the primary config, the way a command line would:

```json
{
  "groups": { "model": "vit", "optimizer": null },
  "values": { "model.dropout": 0.2, "trainer.devices": [0, 1] }
}
```

| Member | Meaning |
|--------|---------|
| `groups` | Option chosen per group key: the group path (`model`, `model/backbone`), or `group@package` for a group the defaults list places under another package (`sink@output`), as Hydra keys its choices. `null` leaves the group out. Absent groups keep their default. |
| `values` | Value set per dotted config path. Any JSON value; numbers must be finite. |

The server turns a selection into Hydra overrides:

- Groups are processed parent before child. A group in the defaults list becomes `group=option` or `~group`; a top-level
  group not in it becomes `+group=option`. Edits of nested groups that are not in use are dropped.
- Values become `path=value`, written in Hydra's grammar and quoted when needed; a string containing `${...}` stays an
  interpolation. Edits of keys the composed config lacks are dropped. A whole number set on a key whose default is a
  float is sent as a float, since JSON cannot tell `2.0` from `2`.
- Edits equal to the defaults are left out.

## Client messages

```json
{ "type": "compose", "requestId": 1, "selection": { "groups": {}, "values": {} } }
{ "type": "apply", "requestId": 2, "selection": { "groups": {}, "values": {} } }
{ "type": "read", "requestId": 3, "path": "detector/yolo.yaml" }
{
  "type": "edit",
  "requestId": 4,
  "path": "detector/yolo.yaml",
  "revision": "9f86d081…",
  "edits": [
    { "op": "set", "key": ["thresholds", "score"], "type": "float", "value": 0.3 },
    { "op": "add", "key": ["augment"], "type": "mapping" },
    { "op": "add", "key": ["augment", "flip"], "type": "boolean", "value": true },
    { "op": "remove", "key": ["max_detections"] }
  ]
}
```

`requestId` is an integer chosen by the client and echoed in the answer. `compose` only composes; `apply` composes,
hands the config to the application and makes it current. `read` asks for the text of a YAML file of the config
directory, by a path the document's `files` list; any other path is answered with `failed`.

`edit` changes a file and saves it at once. `revision` is the one of the `file` message the edits were made on; if the
file changed since, nothing is written and the request fails. Edits are made in order, each on the file as the earlier
ones leave it, and either all are saved or none:

| `op` | Does | `type` and `value` |
|------|------|--------------------|
| `set` | Replaces the value of an existing key that does not hold keys | Required |
| `add` | Adds a key at the end of its mapping; its parent keys must exist, so add a mapping before the keys inside it | Required; `mapping` adds an empty mapping and takes no value |
| `remove` | Removes a key and everything under it | Ignored |

`key` lists the keys from the top of the file to the edited one. `type` is one of the entry types below except `other`,
and `value` must be of that type: a whole number for `integer`, any finite number for `float`, and an array of scalars
for `list`. The file keeps its comments, key order, quoting and indentation; only the edited lines change. The
application keeps the config it runs with until the next apply.

## Server messages

| `type` | `requestId` | Other members | Sent |
|--------|-------------|---------------|------|
| `composed` | Request answered | `document` | To the client that sent `compose` |
| `applied` | Request answered, or `null` | `document` | To a client when it connects (`null`), and to every client after an apply (`null` for all but the client that sent it) |
| `file` | Request answered | `path`, `text`, `revision`, `entries` | To the client that sent `read` or `edit`, with the file as it now is |
| `changed` | `null` | `paths` | To every client when YAML files of the config directory were added, removed or changed by another client or another program; not to the client whose edit made the change |
| `failed` | Request answered, or `null` if it could not be read | `message` | To the client that sent the request |

An apply rejected by the application is answered with `failed` and does not change the current config.

## Document

```json
{
  "selection": { "groups": { "model": "vit" }, "values": {} },
  "groups": [{ "path": "model", "options": ["resnet", "vit"], "selected": "vit", "defaultSelected": "resnet" }],
  "root": { "kind": "section", "key": "", "path": "", "children": [] },
  "overrides": ["model=vit"],
  "droppedGroups": [],
  "droppedValues": ["model.depth"],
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
| `selection` | Edits that took effect, normalized as above |
| `groups` | Every top-level group and the nested groups in use, sorted by key; a group placed under another package is listed once per package as `group@package` instead of by its path. `selected` is `null` for groups not in use |
| `root` | Composed config without the `hydra` node |
| `overrides` | Command line overrides reproducing the config |
| `droppedGroups`, `droppedValues` | Paths of edits dropped because they no longer apply |
| `sources` | The primary config, with every config loaded through a defaults list nested under the config listing it |
| `files` | Every YAML file of the config directory, sorted by path, outside its `hydra` directory |
| `dependencies` | Interpolations through which one loaded config reads a value another loaded config wrote |

Nodes of `root` are sections or fields. A section is `{ "kind": "section", "key", "path", "children" }`; the root has
the empty key and path. A field is:

| Member | Meaning |
|--------|---------|
| `kind` | `"field"` |
| `key`, `path` | Last key and dotted path |
| `type` | `integer`, `float`, `boolean`, `string`, `enum`, `list` or `any` (null, missing, or a mapping an interpolation resolves to) |
| `value` | Resolved value; `null` if missing or unresolvable. Non-finite floats are `"NaN"`, `"Infinity"` and `"-Infinity"`. |
| `choices` | Member names of an `enum` field; absent otherwise |
| `interpolation` | Expression the value comes from, if any |
| `resolutionError` | Why the interpolation could not be resolved, if it could not |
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

The config that wrote a key is the last file setting it as Hydra merges the loaded files at their packages; structured
configs write none. Node interpolations count wherever they appear, inside resolver arguments too, as does the key
`oc.select` reads. Interpolations reading a value from the config holding them are left out, and each dependency is
listed once.

A file is `{ "path", "isInUse" }`: its path relative to the config directory with `/` separators, and whether the
composition loads it. Files that exist but are not loaded, such as the options not chosen or the options of a group
the chosen options do not use, have `isInUse` false.

## File entries

`revision` fingerprints the text, to send back with edits. `entries` lists the keys of the file in the order written,
or is `null` when the top of the file is not a mapping, so the file cannot be edited key by key. An entry is either:

```json
{ "key": "thresholds", "kind": "mapping", "comment": null, "entries": [] }
{ "key": "score", "kind": "value", "type": "float", "value": 0.25, "comment": "lowest score kept" }
```

| Member | Meaning |
|--------|---------|
| `key` | Key as written |
| `comment` | Comment at the end of the key's line, without `#`; `null` if none |
| `entries` | Keys of a mapping |
| `type` | `integer`, `float`, `boolean`, `string`, `null`, `list` (a list of scalars) or `other` (anything else, such as a defaults list or a list of mappings) |
| `value` | Value as written: interpolations and `???` stay strings, `other` values are plain JSON, with non-finite floats as `"NaN"`, `"Infinity"` and `"-Infinity"` |

## Security

Browsers let any page open a WebSocket to `localhost`, and the server edits files, so it admits only clients that pass
its access token as the `token` query parameter (`ws://localhost:8766/?token=...`); others get HTTP 401. The
application either hands the server a token it also gives to the page, or reads the one the server generates. The
server also accepts only the origins it is given; by default pages served from this machine and clients that send no
`Origin` header.
