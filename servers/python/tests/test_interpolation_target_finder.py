import pytest

from hydra_ui_server.composition import InterpolationTargetFinder

FINDER: InterpolationTargetFinder = InterpolationTargetFinder()


@pytest.mark.parametrize(
    ("text", "key", "targets"),
    [
        ("${dataset.classes}", ("detector", "classes"), (("dataset", "classes"),)),
        ("${.score}", ("detector", "iou"), (("detector", "score"),)),
        ("${..seed}", ("detector", "head", "seed"), (("detector", "seed"),)),
        ("out/${name}-${name}", ("out",), (("name",),)),
        ("${oc.select:tracker.is_enabled,false}", ("a",), (("tracker", "is_enabled"),)),
        ("${model[width]}", ("a",), (("model", "width"),)),
        ("${oc.select:a,b} ${x}", ("k",), (("a",), ("x",))),
        ("${oc.env:${run.name}}", ("k",), (("run", "name"),)),
    ],
)
def test_keys_read_are_found_once_in_the_order_written(
    text: str, key: tuple[str, ...], targets: tuple[tuple[str, ...], ...]
) -> None:
    assert FINDER.find_targets(text, key) == targets


@pytest.mark.parametrize(("text", "key"), [("${now:%H}", ("a",)), ("\\${name}", ("a",)), ("${....name}", ("a", "b"))])
def test_values_reading_no_key_have_no_targets(text: str, key: tuple[str, ...]) -> None:
    assert FINDER.find_targets(text, key) == ()
