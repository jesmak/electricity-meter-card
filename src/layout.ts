/** The card's layout from its size: when it is compact, and what each phase's chart grows by in the full layout. */
import { heightMode } from "./height";
import type { HeightConfig } from "./height";
import { ROW_GAP_PX, ROW_PX } from "./rows";

/** A height the card is held to, and whether it is only the most it may grow to (`max_height`) rather than its height. */
export interface Held {
    px: number;
    upTo: boolean;
}

/**
 * The height the card is held to, or undefined when it takes the height its content needs: the rows set in a sections
 * view's layout tab, or outside one `height` with `height_mode: fixed`, or as the most it grows to, `max_height` with
 * `max`.
 */
export function heldHeight(config: HeightConfig, layout: string | undefined): Held | undefined {
    const rows = config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
    if (layout === "grid" && typeof rows === "number") return { px: rows * ROW_PX - ROW_GAP_PX, upTo: false };
    const mode = heightMode(config);
    if (mode === "fixed" && config.height) return { px: config.height, upTo: false };
    if (mode === "max" && config.max_height) return { px: config.max_height, upTo: true };
    return undefined;
}

/**
 * What each phase's chart grows by, in whole pixels: first to its phase's numbers, `toNumbers` pixels each where they are
 * taller than the chart and what is under it, and then its share of the `spare` room the card has left over on its rows.
 * What doesn't share evenly goes to the last chart. Rounded down, so the charts never push the card past the rows it
 * fills, with 0.01 px of room for floating-point noise in the measured heights.
 */
export function chartGrowth(toNumbers: number[], spare: number): number[] {
    const each = toNumbers.length ? Math.floor(spare / toNumbers.length) : 0;
    const rest = spare - each * toNumbers.length;
    return toNumbers.map((own, i) => Math.floor(own + each + (i === toNumbers.length - 1 ? rest : 0) + 0.01));
}
