# protocol

## Overview

Messages of the [config protocol](../../../../../spec/config-protocol.md).

## Components

| Component | Responsibility |
|-----------|----------------|
| [request_decoder.py](request_decoder.py) | `RequestDecoder`: validating client messages into requests |
| [request_type.py](request_type.py) | Type of a client message: compose, read or edit |
| [compose_request.py](compose_request.py) | Decoded request to compose the config |
| [file_request.py](file_request.py) | Decoded request to read a config file |
| [edit_request.py](edit_request.py) | Decoded request to edit and save a config file |
| [response_encoder.py](response_encoder.py) | `ResponseEncoder`: composed, file, changed and failed messages |
| [response_type.py](response_type.py) | Type of a server message |
| [file_messages.py](file_messages.py) | `FileMessages`: the `file` messages answering reads, with the explanation, and edits, without it |
| [file_snapshot.py](file_snapshot.py) | A config file as the `file` message presents it |
| [error.py](error.py) | `ProtocolError`: error of malformed messages |
