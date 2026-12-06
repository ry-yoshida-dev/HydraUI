import pytest

from hydra_ui_server.serving import ListenHost


@pytest.mark.parametrize(
    ("host", "authority", "is_every_interface"),
    [
        ("localhost", "localhost", False),
        ("127.0.0.1", "127.0.0.1", False),
        ("::1", "[::1]", False),
        ("0.0.0.0", "localhost", True),
        ("::", "localhost", True),
        ("", "localhost", True),
    ],
)
def test_servers_are_reached_from_this_machine(host: str, authority: str, is_every_interface: bool) -> None:
    assert ListenHost(host).authority == authority
    assert ListenHost(host).is_every_interface is is_every_interface
