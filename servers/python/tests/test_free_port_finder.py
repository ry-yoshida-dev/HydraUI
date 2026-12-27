import socket

from hydra_ui_server.serving import FreePortFinder


def test_the_port_found_is_free_on_every_address_of_the_host() -> None:
    port: int = FreePortFinder.on("localhost")
    for family, _, _, _, address in socket.getaddrinfo("localhost", port, type=socket.SOCK_STREAM):
        with socket.socket(family, socket.SOCK_STREAM) as bound:
            bound.bind(address)
