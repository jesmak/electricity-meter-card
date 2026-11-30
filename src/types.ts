import type { RowStepConfig } from "./rows";

/** One phase of the meter, by its sensors. Only the current is required. */
export interface PhaseConfig {
    current: string;
    voltage?: string;
    power?: string;
    name?: string;
}

export interface ElectricityMeterCardConfig extends RowStepConfig {
    type: string;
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
    /** Whether the charts draw each period's lowest and highest current as a band around its mean. */
    show_range?: boolean;
}
