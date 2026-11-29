# YOLO detector

Finds the objects of each frame in one pass. Most values below were evaluated together; read the explanation of a key
before changing it.

Frames go through these steps, in order: resize (`input_size`) → features (`backbone`) → score cut-off
(`thresholds.score`) → overlap removal (`thresholds.iou`) → the best `max_detections` boxes.

## `backbone` Network extracting the features

Choose a file of `detector/backbone/`. Each comes with its own trained weights, so switching it switches the weights.

| File | When to use it |
|------|----------------|
| `cspdarknet` | Default; a good balance of speed and accuracy |
| `resnet` | Comparing with results from older evaluations |
| `swin` | Small objects; needs more GPU memory |

## `input_size` Resolution frames are resized to

Frames keep their aspect ratio: the longer side is scaled to this size and the rest is padded. Use a multiple of 32.

![A 1920×1080 frame scaled into a square input and padded](images/letterbox.svg)

| Value | Suits |
|-------|-------|
| `320` | Close-up cameras; small distant objects are missed |
| `640` | Default; the size the weights were trained at |
| `1280` | High or wide-angle cameras; inference takes about four times as long |

## `thresholds` Cut-offs applied to the candidates

`score` drops weak candidates, then `iou` merges candidates covering the same object. `per_class` overrides `score`
for single classes.

## `thresholds.score` Lowest score kept

Candidates scoring below this are dropped before overlap removal. Lowering it misses fewer objects but adds false
detections and time.

When measuring accuracy, lower it to `0.001` and choose the operating value from the precision-recall curve.

## `thresholds.iou` Overlap at which candidates count as one object

Of the candidates covering one object, the best-scoring box is kept, and every other box overlapping it by more than
this IoU is dropped.

![Two candidate boxes for one person and their intersection](images/iou.svg)

IoU is the area of the intersection divided by the area of the union: **IoU = |A ∩ B| / |A ∪ B|**.

| Value | What happens |
|-------|--------------|
| `0.30` | Neighbouring people are dropped too; too low for crowds and car parks |
| `0.45` | Default; pedestrian and vehicle results were evaluated at this value |
| `0.70` | Duplicate boxes remain on one object, splitting its track |

> In crowded scenes, raise this to 0.5–0.6 rather than lowering `thresholds.score`.

Background: [Soft-NMS (Bodla et al., 2017)](https://arxiv.org/abs/1704.04503).
