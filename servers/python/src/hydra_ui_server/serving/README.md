# serving

## Overview

What the config server does for its clients beyond reading their messages: who is connected, where it listens, the
watch of the config directory for changes made elsewhere, the saves of their edits, and the `file` messages answering
reads and edits.

## Components

| Component | Responsibility |
|-----------|----------------|
| [connected_clients.py](connected_clients.py) | `ConnectedClients`: connections of the clients, to send them all a message |
| [file_watch.py](file_watch.py) | `FileWatch`: checking the config directory for changed files while clients are connected, and telling them |
| [save_session.py](save_session.py) | `SaveSession`: making and saving the edits of each request, one save at a time |
| [file_messages.py](file_messages.py) | `FileMessages`: the `file` messages answering reads, with the explanation, and edits, without it |
| [shielded_work.py](shielded_work.py) | `ShieldedWork`: work that runs to its end even when the client waiting for it leaves |
| [listen_host.py](listen_host.py) | `ListenHost`: interface the server listens on, and the host clients on this machine reach it at |
| [free_port.py](free_port.py) | `FreePort`: a port free on every address a host name stands for |
| [listen_endpoint.py](listen_endpoint.py) | One address a host name resolves to |
