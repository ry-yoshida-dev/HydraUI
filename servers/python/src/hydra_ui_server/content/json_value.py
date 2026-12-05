"""JSON value type shared by the protocol and the composition."""

type JsonValue = None | bool | int | float | str | list[JsonValue] | dict[str, JsonValue]
