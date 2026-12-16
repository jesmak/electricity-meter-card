/** The meter's numbers: readings in the card's units, how loaded a phase is, and the recorder's statistics as a window of periods. */
import type { HassEntity, StatisticRow } from "./hass";
import type { Layout } from "./size";
import type { ElectricityMeterCardConfig } from "./types";

export const DEFAULT_ICON = "mdi:transmission-tower";
export const DEFAULT_FUSE = 25;
export const DEFAULT_NOMINAL_VOLTAGE = 230;
export const DEFAULT_HOURS = 24;

/** A share of the maximum from which a bar turns amber, and from which red. */
const WARN_SHARE = 0.6;
const ALERT_SHARE = 0.8;

/** EN 50160 allows the supply voltage 10 % either side of nominal. Within 2 % of either limit the voltage is shown amber. */
export const VOLTAGE_TOLERANCE = 0.1;
const VOLTAGE_MARGIN = 0.02;

/** The voltage band's scale reaches this far either side of nominal, a little past the limits. */
export const VOLTAGE_SCALE = 0.13;

/**
 * Up to this many hours the 5-minute statistics are fetched, which keep a short peak in view. Beyond it the hourly ones,
 * a twelfth as many rows to fetch and draw over a long window.
 */
const SHORT_TERM_HOURS = 48;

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
export function runsOf<T extends { start: number }>(periods: T[], periodMs: number): T[][] {
    const runs: T[][] = [];
    for (const period of periods) {
        const run = runs[runs.length - 1];
        const last = run?.[run.length - 1];
        if (run && last && period.start - last.start <= periodMs * 1.5) run.push(period);
        else runs.push([period]);
    }
    return runs;
}

/** A point of a chart's line: a moment in milliseconds and the mean, lowest and highest value drawn at it. */
export interface ChartPoint {
    at: number;
    mean: number;
    min: number;
    max: number;
}

/**
 * The window's periods as points to draw, in runs broken where the recorder has a gap. A period is drawn at its middle,
 * and one alone between two gaps across its width, as a single point draws nothing. The first run reaches back to the
 * window's `start` when its first period is the window's first, and the last run on to `now` at the reading now (`live`)
 * when its last period is the latest the recorder has had time to write, so the line spans the whole chart.
 */
export function chartRuns(periods: Period[], periodMs: number, start: number, now: number, live: number | null): ChartPoint[][] {
    const runs = runsOf(periods, periodMs).map((run) =>
        run.length > 1
            ? run.map((p) => ({ at: p.start + periodMs / 2, mean: p.mean, min: p.min, max: p.max }))
            : [
                  { at: run[0]!.start, mean: run[0]!.mean, min: run[0]!.min, max: run[0]!.max },
                  { at: run[0]!.start + periodMs, mean: run[0]!.mean, min: run[0]!.min, max: run[0]!.max },
              ],
    );
    const first = runs[0]?.[0];
    if (first && periods[0]!.start <= start + periodMs) runs[0]!.unshift({ ...first, at: start });
    const lastRun = runs[runs.length - 1];
    const last = periods[periods.length - 1];
    // The recorder writes a period a few minutes after it ends, so the latest one may end up to two periods ago.
    if (lastRun && last && live !== null && last.start + periodMs >= now - 2 * periodMs) {
        lastRun.push({ at: now, mean: live, min: live, max: live });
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

/** A period of one stacked layer: where its band starts and ends on the chart. */
export interface Layer {
    start: number;
    lower: number;
    upper: number;
}

/**
 * The phases' means stacked, one layer a phase, each on the ones before it. Only the periods every phase has a value for
 * are drawn, as a layer missing under the others would drop them to the floor.
 */
export function stackOf(series: Period[][]): Layer[][] {
    const starts = (series[0] ?? []).map((p) => p.start).filter((start) => series.every((s) => s.some((p) => p.start === start)));
    const below = new Map(starts.map((start) => [start, 0]));
    return series.map((periods) => {
        const means = new Map(periods.map((p) => [p.start, p.mean]));
        return starts.map((start) => {
            const lower = below.get(start)!;
            const upper = lower + Math.max(0, means.get(start)!);
            below.set(start, upper);
            return { start, lower, upper };
        });
    });
}

/** The card's icon, its own when the option is left out, or an empty text for none. */
export function iconOf(config: ElectricityMeterCardConfig): string {
    return (config.icon ?? DEFAULT_ICON).trim();
}

/** The total power's sensor: the configured one, or with one phase that phase's power. */
export function totalPowerOf(config: ElectricityMeterCardConfig): string | undefined {
    return config.power || (config.phases.length === 1 ? config.phases[0]!.power : undefined);
}

/**
 * Whether the compact chart stacks the phases' power: every phase has a power sensor, and the stack is asked for or there
 * is no total power sensor to draw a line from.
 */
export function stackedOf(config: ElectricityMeterCardConfig): boolean {
    return (config.compact_chart !== "total" || !totalPowerOf(config)) && config.phases.every((phase) => phase.power);
}

/** The sensors whose statistics a layout shows: the currents always, the voltages and phases' power as the layout draws them, and the total power but in the line. */
export function statisticIdsOf(config: ElectricityMeterCardConfig, layout: Layout): string[] {
    const ids = config.phases.flatMap((p) => [
        p.current,
        layout === "full" ? p.voltage : undefined,
        layout === "full" || (layout === "compact" && stackedOf(config)) ? p.power : undefined,
    ]);
    return [...new Set([...ids, layout === "line" ? undefined : totalPowerOf(config)].filter((id): id is string => Boolean(id)))];
}
