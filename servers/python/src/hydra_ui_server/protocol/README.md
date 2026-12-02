# protocol

## Overview

Messages of [spec/config-protocol.md](../../../../../spec/config-protocol.md).

## Components

| Component | Responsibility |
|-----------|----------------|
| [request_decoder.py](request_decoder.py) | Validating client messages into requests |
| [compose_request.py](compose_request.py) | Decoded request to compose a selection |
| [file_request.py](file_request.py) | Decoded request to read a config file |
| [edit_request.py](edit_request.py) | Decoded request to edit and save a config file |
| [message_type.py](message_type.py) | Type of a client message: compose, read or edit |
| [response_encoder.py](response_encoder.py) | Composed, file, changed and failed messages |
| [file_snapshot.py](file_snapshot.py) | A config file as the `file` message presents it |
| [protocol_error.py](protocol_error.py) | Error of malformed messages |
