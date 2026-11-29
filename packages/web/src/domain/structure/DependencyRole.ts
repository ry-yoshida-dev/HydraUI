/**
 * How a config or link relates to the chosen config: `uses` when the chosen config reads values from it, `usedBy` when
 * it reads values from the chosen config.
 */
export type DependencyRole = "uses" | "usedBy";
