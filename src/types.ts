import type { ActionConfig } from "./hass";
import type { Layout } from "./size";

/** One phase of the meter, by its sensors. Only the current is required. */
export interface PhaseConfig {
    current: string;
    voltage?: string;
    power?: string;
    name?: string;
}

/** Tap, hold and double tap on a part that stands for an entity. */
export interface ActionsConfig {
    tap_action?: ActionConfig;
    hold_action?: ActionConfig;
    double_tap_action?: ActionConfig;
}

type CompactChart = "phases" | "total";

export interface ElectricityMeterCardConfig extends ActionsConfig {
    type: string;
    layout?: Layout;
    title?: string;
    icon?: string;
    /** One to three phases. */
    phases: PhaseConfig[];
    /** The meter's total power. With one phase, that phase's power stands in for it. */
    power?: string;
    /** The main fuse per phase, in amperes. */
    fuse?: number;
    /** The grid's nominal voltage, which the voltage band and the power the fuse allows are counted from. */
    nominal_voltage?: number;
    /** How many hours back the charts, the voltage range and the maximums reach. */
    hours_to_show?: number;
    /** Whether the full layout's charts draw each period's lowest and highest current as a band around its mean. */
    show_range?: boolean;
    /** What the compact layout's chart draws: the phases' power stacked, or the total. */
    compact_chart?: CompactChart;
    /** The card's rows where there is no layout tab to set them, as in a masonry view or a stack. */
    rows?: number;
    /** The card's height in pixels, for a dashboard fitted by the pixel such as a kiosk, never less than its content needs. */
    height?: number;
    /** Set by a sections view's layout tab. */
    grid_options?: { rows?: number | string; columns?: number | string };
}
