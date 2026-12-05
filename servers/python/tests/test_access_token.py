import pytest

from hydra_ui_server.access import AccessToken


def test_only_the_exact_token_is_admitted() -> None:
    token: AccessToken = AccessToken("s3cret")
    assert token.admits("/?token=s3cret")
    assert token.admits("/path?other=1&token=s3cret")
    assert not token.admits("/")
    assert not token.admits("/?token=s3cre")
    assert not token.admits("/?token=s3cret&token=s3cret")


def test_tokens_are_generated_and_never_empty() -> None:
    assert AccessToken().value != AccessToken().value
    with pytest.raises(ValueError, match="empty"):
        AccessToken("")
