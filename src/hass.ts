/** The little of Home Assistant a card needs, so the unmaintained custom-card-helpers isn't a dependency. */

export interface HassEntity {
    entity_id: string;
    state: string;
    last_changed: string;
    attributes: Record<string, unknown>;
}

/** One row of `recorder/statistics_during_period`: a period's mean, lowest and highest value, its start in milliseconds. */
export interface StatisticRow {
    start: number;
    mean?: number | null;
    min?: number | null;
    max?: number | null;
}

export interface HomeAssistant {
    states: Record<string, HassEntity | undefined>;
    language?: string;
    locale?: { language?: string };
    callWS<T>(message: Record<string, unknown>): Promise<T>;
}

/** A tap, hold or double tap action, which Home Assistant's own handler reads. */
export interface ActionConfig {
    action: string;
    [key: string]: unknown;
}
