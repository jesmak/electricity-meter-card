/** The meter's numbers: readings in the card's units, how loaded a phase is, and the recorder's statistics as a window of periods. */
import type { HassEntity, StatisticRow } from "./hass";

export const DEFAULT_FUSE = 25;
export const DEFAULT_NOMINAL_VOLTAGE = 230;
export const DEFAULT_HOURS = 24;

/** A share of the maximum from which a bar turns amber, and from which red. */
export const WARN_SHARE = 0.6;
export const ALERT_SHARE = 0.8;

/** EN 50160 allows the supply voltage 10 % either side of nominal. Within 2 % of either limit the voltage is shown amber. */
export const VOLTAGE_TOLERANCE = 0.1;
export const VOLTAGE_MARGIN = 0.02;

/** The voltage band's scale reaches this far either side of nominal, a little past the limits. */
export const VOLTAGE_SCALE = 0.13;

/**
 * Up to this many hours the 5-minute statistics are fetched, which keep a short peak in view. Beyond it the hourly ones,
 * a twelfth as many rows to fetch and draw over a long window.
 */
export const SHORT_TERM_HOURS = 48;

export type Level = "ok" | "warn" | "alert";

const FACTORS: Record<string, Record<string, number>> = {
    current: { A: 1, mA: 0.001 },
    voltage: { V: 1, mV: 0.001, kV: 1000 },
    power: { kW: 1, W: 0.001, MW: 1000, mW: 0.000001 },
};

/**
 * A sensor's reading in the card's units, A, V or kW, or null when it has none: unavailable, not a number, or in a unit
 * the card can't convert. A reading with no unit is taken as being in the card's own.
 */
export function reading(state: HassEntity | undefined, kind: keyof typeof FACTORS): number | null {
    if (!state) return null;
    const value = Number(state.state);
    if (state.state === "" || !Number.isFinite(value)) return null;
    const unit = state.attributes.unit_of_measurement;
    if (unit === undefined || unit === null || unit === "") return value;
    const factor = FACTORS[kind]![String(unit)];
    return factor === undefined ? null : value * factor;
}

/** The units the recorder is asked to convert the statistics to, so they come in the card's own. */
export const STATISTIC_UNITS = { electric_current: "A", voltage: "V", power: "kW" };

/** How loaded something is, by its share of the maximum. */
export function level(value: number, max: number): Level {
    const share = max > 0 ? value / max : 0;
    return share >= ALERT_SHARE ? "alert" : share >= WARN_SHARE ? "warn" : "ok";
}

/** A voltage outside the band is an alert, one within 2 % of either limit a warning. */
export function voltageLevel(voltage: number, nominal: number): Level {
    const low = nominal * (1 - VOLTAGE_TOLERANCE);
    const high = nominal * (1 + VOLTAGE_TOLERANCE);
    if (voltage < low || voltage > high) return "alert";
    return voltage < low * (1 + VOLTAGE_MARGIN) || voltage > high * (1 - VOLTAGE_MARGIN) ? "warn" : "ok";
}

/** The power the fuse allows on all the phases together, in kW. */
export function maxPower(phases: number, fuse: number, nominal: number): number {
    return (phases * fuse * nominal) / 1000;
}

/** One period of the statistics. A period the recorder has no value for is left out of the window. */
export interface Period {
    start: number;
    mean: number;
    min: number;
    max: number;
}

/** The statistics' rows as periods, oldest first. A row missing its mean is dropped. A missing min or max is the mean. */
export function periodsOf(rows: StatisticRow[] | undefined): Period[] {
    return (rows ?? [])
        .filter((row) => typeof row.mean === "number" && Number.isFinite(row.mean))
        .map((row) => ({ start: row.start, mean: row.mean!, min: row.min ?? row.mean!, max: row.max ?? row.mean! }))
        .sort((a, b) => a.start - b.start);
}

/** The period the window is fetched in, in milliseconds, and the recorder's name for it. */
export function periodOf(hours: number): { name: "5minute" | "hour"; ms: number } {
    return hours <= SHORT_TERM_HOURS ? { name: "5minute", ms: 5 * 60_000 } : { name: "hour", ms: 3_600_000 };
}

/** The period with the highest maximum, or undefined in a window with none. */
export function peakOf(periods: Period[]): Period | undefined {
    let peak: Period | undefined;
    for (const period of periods) if (!peak || period.max > peak.max) peak = period;
    return peak;
}

/** The window's lowest and highest value with the reading now among them, or undefined when there is neither. */
export function rangeOf(periods: Period[], now: number | null): { min: number; max: number } | undefined {
    const values = [...periods.flatMap((p) => [p.min, p.max]), ...(now === null ? [] : [now])];
    return values.length ? { min: Math.min(...values), max: Math.max(...values) } : undefined;
}

/**
 * The window's periods as lines to draw: runs of periods one after another, a new run starting where the recorder has a
 * gap, so a gap shows as one rather than as a straight line across it.
 */
export function runsOf(periods: Period[], periodMs: number): Period[][] {
    const runs: Period[][] = [];
    for (const period of periods) {
        const run = runs[runs.length - 1];
        const last = run?.[run.length - 1];
        if (run && last && period.start - last.start <= periodMs * 1.5) run.push(period);
        else runs.push([period]);
    }
    return runs;
}

/** Where a value sits on a scale from `low` to `high`, from 0 to 1, held inside it. */
export function share(value: number, low: number, high: number): number {
    return high > low ? Math.min(1, Math.max(0, (value - low) / (high - low))) : 0;
}

/** The grid lines' step on a scale of 0 to the fuse: every 5 A up to a 40 A fuse, every 10 A above it. */
export function gridStep(fuse: number): number {
    return fuse > 40 ? 10 : 5;
}
