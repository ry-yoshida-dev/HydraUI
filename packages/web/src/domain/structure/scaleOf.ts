/**
 * Zoom factor of a container drawn with a transform, told by how wide it is drawn against its own layout width.
 *
 * @param drawnWidth - Width of the container on the screen.
 * @param layoutWidth - Width of the container before the transform, such as its `offsetWidth`.
 * @returns The factor; 1 for a container with no width.
 */
export function scaleOf(drawnWidth: number, layoutWidth: number): number {
  return layoutWidth > 0 && drawnWidth > 0 ? drawnWidth / layoutWidth : 1;
}
