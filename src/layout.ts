/** The card's layout from its size: when it is compact, and what each phase's chart grows by in the full layout. */
import { heightMode } from "./height";
import type { HeightConfig } from "./height";
import { ROW_GAP_PX, ROW_PX } from "./rows";

/**
 * The height the card is held to, or undefined when it takes the height its content needs: the rows set in a sections
 * view's layout tab, or outside one `height` with `height_mode: fixed` or `max_height` with `max`.
 */
export function heldHeight(config: HeightConfig, layout: string | undefined): number | undefined {
    const rows = config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
    if (layout === "grid" && typeof rows === "number") return rows * ROW_PX - ROW_GAP_PX;
    const mode = heightMode(config);
    if (mode === "fixed" && config.height) return config.height;
    if (mode === "max" && config.max_height) return config.max_height;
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
