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


@pytest.mark.parametrize("secret", ["a+b&c#d%e f", "plain", "ü/?="])
def test_the_query_carries_any_token_back_exactly(secret: str) -> None:
    token: AccessToken = AccessToken(secret)
    assert token.admits(f"/?{token.query()}")
    assert not AccessToken(secret + "x").admits(f"/?{token.query()}")


def test_only_generated_tokens_are_marked_so() -> None:
    assert AccessToken().is_generated
    assert not AccessToken("given").is_generated
