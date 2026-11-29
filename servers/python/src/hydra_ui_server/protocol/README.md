# protocol

## Overview

Messages of [spec/config-protocol.md](../../../../../spec/config-protocol.md).

## Components

| Component | Responsibility |
|-----------|----------------|
| [request_decoder.py](request_decoder.py) | Validating client messages into requests |
| [client_request.py](client_request.py) | Decoded request to compose or apply a selection |
| [file_request.py](file_request.py) | Decoded request to read a config file |
| [edit_request.py](edit_request.py) | Decoded request to edit and save a config file |
| [message_type.py](message_type.py) | Type of a client message: compose, apply, read or edit |
| [request_kind.py](request_kind.py) | Whether a selection is composed or applied |
| [response_encoder.py](response_encoder.py) | Composed, applied, file and failed messages |
| [protocol_error.py](protocol_error.py) | Error of malformed messages |
