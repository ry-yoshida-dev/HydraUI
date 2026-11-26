/**
 * Entry of the config directory's file tree.
 */
export type FileTreeNode =
  | {
      readonly kind: "directory";
      /** Last segment of the path. */
      readonly name: string;
      /** Path relative to the config directory, such as `detector/backbone`. */
      readonly path: string;
      /** Whether the composition loads any file below the directory. */
      readonly isInUse: boolean;
      /** Files first, then directories, each sorted by name. */
      readonly children: readonly FileTreeNode[];
    }
  | {
      readonly kind: "file";
      readonly name: string;
      /** Path relative to the config directory, such as `detector/yolo.yaml`. */
      readonly path: string;
      /** Whether the composition loads the file. */
      readonly isInUse: boolean;
    };
