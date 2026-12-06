import { createContext } from "react";

/**
 * Whether a part is drawn inside another, as the explorer draws the tree, the map and the editor, so that it leaves to
 * the outer part what the page needs only once: containing render failures, tooltips and notices about the config.
 */
export const InsidePartContext = createContext<boolean>(false);
