# serving

## Overview

What the config server does for its clients beyond reading their messages: who is connected, where it listens, the
watch of the config directory for changes made elsewhere, the saves of their edits, and the `file` messages answering
reads and edits.

## Components

| Component | Responsibility |
|-----------|----------------|
| [connected_clients.py](connected_clients.py) | `ConnectedClients`: connections of the clients, to send them all a message |
| [file_change_announcer.py](file_change_announcer.py) | `FileChangeAnnouncer`: checking the config directory for changed files while clients are connected, and telling them |
| [edit_saver.py](edit_saver.py) | `EditSaver`: making and saving the edits of each request, one save at a time |
| [file_message_writer.py](file_message_writer.py) | `FileMessageWriter`: the `file` messages answering reads, with the explanation, and edits, without it |
| [shielded_runner.py](shielded_runner.py) | `ShieldedRunner`: work that runs to its end even when the client waiting for it leaves |
| [listen_host.py](listen_host.py) | `ListenHost`: interface the server listens on, and the host clients on this machine reach it at |
| [free_port_finder.py](free_port_finder.py) | `FreePortFinder`: finding a port free on every address a host name stands for |
| [listen_endpoint.py](listen_endpoint.py) | One address a host name resolves to |
