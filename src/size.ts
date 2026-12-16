/**
 * The card's height in a sections view's rows. The line is one row. The full and the compact layout have a least and a
 * default number of rows, which follow from the configuration alone, and are as tall as the layout tab's rows or `rows`
 * in YAML, the charts sharing what the rows leave beyond the rest.
 */
import type { PhaseConfig } from "./types";

export type Layout = "full" | "compact" | "line";

export const LAYOUTS: Layout[] = ["full", "compact", "line"];

/** A sections view's row and the gap between two, in pixels. */
const ROW = 56;
const ROW_GAP = 8;

/** The gap between the card's parts, and its padding and border top and bottom together. */
const PART_GAP = 8;
const EDGES = 2 * 16 + 2 * 1;

/** The header row, and the total's bar with the labels under it. */
const HEADER = 32;
const TOTAL = 8 + 3 + 15;
/** A phase's rule and the room under it. */
const PHASE_EDGE = 1 + 8;
/** A phase's voltage: its labels, the room under them, the band and the room under that. */
const VOLTAGE = 15 + 4 + 8 + 6;

/**
 * A phase's numbers: its name, the current, the power with a power sensor, the gap before the maxima, the maximum current
 * and the maximum power with a power sensor. The last line ends at its baseline, which takes its line's last 5 px off.
 * Checked live.
 */
const NAME_CURRENT = 20 + 2 + 25;
const LINE = 16;
const PEAK_GAP = 6;
const LAST_LINE_TRIM = 5;

/** A chart's least height, and the height it has at the layout's default rows. */
export const CHART_LEAST = 40;
const CHART_DEFAULT = 80;

/** The compact layout's chips. */
const CHIPS = 26;

/** Whether the card has a total power: a sensor for it, or one on every phase to add up. A single phase's own is both. */
export function hasTotal(phases: PhaseConfig[], power: string | undefined): boolean {
    return Boolean(power) || phases.every((phase) => phase.power);
}

/** A phase's numbers' height. */
function numbersOf(phase: PhaseConfig): number {
    return NAME_CURRENT + (phase.power ? LINE : 0) + PEAK_GAP + LINE + (phase.power ? LINE : 0) - LAST_LINE_TRIM;
}

/** The full layout's content in pixels, with or without a header and a total's bar, with its charts `chart` px high, each phase as tall as its numbers or its voltage and chart. */
export function fullContent(phases: PhaseConfig[], chart: number, total = true, header = true): number {
    const each = phases.map((phase) => PART_GAP + PHASE_EDGE + Math.max(numbersOf(phase), (phase.voltage ? VOLTAGE : 0) + chart));
    const parts = EDGES + (header ? HEADER : 0) + (total ? PART_GAP + TOTAL : 0) + each.reduce((sum, h) => sum + h, 0);
    // The first phase is then the card's first part, with no gap before it. A total always has a header.
    return header ? parts : parts - PART_GAP;
}

/** The compact layout's content in pixels with its chart `chart` px high. */
function compactContent(chart: number): number {
    return EDGES + HEADER + PART_GAP + 8 + PART_GAP + chart + PART_GAP + CHIPS;
}

/** The least height of a layout's content in pixels, with its charts at their least. */
export function leastHeight(layout: Layout, phases: PhaseConfig[], total = true, header = true): number {
    if (layout === "line") return ROW;
    return layout === "compact" ? compactContent(CHART_LEAST) : fullContent(phases, CHART_LEAST, total, header);
}

/** The whole rows that hold that many pixels. */
export function rowsFor(pixels: number): number {
    return Math.ceil((pixels + ROW_GAP) / (ROW + ROW_GAP) - 1e-9);
}

/** The height of that many rows in pixels, the gaps between them included. */
export function heightOf(rows: number): number {
    return rows * (ROW + ROW_GAP) - ROW_GAP;
}

/** A layout's least and default rows. Without a total power the full layout has no total's bar, and it may have no header. */
export function rowRange(layout: Layout, phases: PhaseConfig[], total = true, header = true): { least: number; preferred: number } {
    if (layout === "line") return { least: 1, preferred: 1 };
    if (layout === "compact") {
        const least = rowsFor(compactContent(CHART_LEAST));
        return { least, preferred: least };
    }
    const least = rowsFor(fullContent(phases, CHART_LEAST, total, header));
    return { least, preferred: Math.max(least, rowsFor(fullContent(phases, CHART_DEFAULT, total, header))) };
}

/** The rows the card is drawn at: the rows given, held to the least, or the default. */
export function rowsOf(layout: Layout, phases: PhaseConfig[], given: number | undefined, total = true, header = true): number {
    const { least, preferred } = rowRange(layout, phases, total, header);
    if (layout === "line") return 1;
    return given === undefined ? preferred : Math.max(least, Math.round(given));
}
