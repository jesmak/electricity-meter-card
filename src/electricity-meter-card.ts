/**
 * A dashboard card for an electricity meter's phases: each phase's current against the main fuse, its voltage within the
 * standard's band and its power, now and over a window of hours from the recorder's statistics, under the total power
 * against what the fuse allows.
 */
import { LitElement, css, html, nothing, svg } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import "./editor";
import { chartGrowth, heldHeight } from "./layout";
import type { HomeAssistant, StatisticRow } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import {
    DEFAULT_FUSE,
    DEFAULT_HOURS,
    DEFAULT_NOMINAL_VOLTAGE,
    STATISTIC_UNITS,
    VOLTAGE_SCALE,
    VOLTAGE_TOLERANCE,
    gridStep,
    level,
    maxPower,
    peakOf,
    periodOf,
    periodsOf,
    rangeOf,
    reading,
    chartRuns,
    share,
    voltageLevel,
} from "./meter";
import type { ChartPoint, Level, Period } from "./meter";
import { drawnScale, fillLimit, filledHeight, filledStyle, spareRoom, validRowStep } from "./rows";
import { gridMinRows, validHeight } from "./height";
import type { ElectricityMeterCardConfig, PhaseConfig } from "./types";

/** Replaced at build time with the version in package.json. */
declare const __CARD_VERSION__: string;

console.info(
    `%c  ELECTRICITY-METER-CARD \n%c  ${__CARD_VERSION__}    `,
    "color: orange; font-weight: bold; background: black",
    "color: white; font-weight: bold; background: dimgray",
);

interface CardRegistration {
    type: string;
    name: string;
    description: string;
    documentationURL?: string;
    preview?: boolean;
}

const registry = window as unknown as { customCards?: CardRegistration[] };
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
    type: "electricity-meter-card",
    name: translate(browserLanguage(), "common.name"),
    description: translate(browserLanguage(), "common.description"),
    documentationURL: "https://github.com/jesmak/electricity-meter-card",
    preview: true,
});

/** How often the statistics are fetched again: as often as the 5-minute ones change, or every 15 minutes for hourly ones. */
const REFETCH_SHORT_MS = 5 * 60_000;
const REFETCH_LONG_MS = 15 * 60_000;

/** The chart's and the current bar's own height before they take any room left over. */
const PLOT_PX = 58;

/**
 * The card's parts by the line heights its styles set, each part after the first with the 8 px gap before it. The header
 * and the total's bar with its labels. A phase's divider and padding, its numbers (the name, the current, the power with
 * a power sensor, the maximum), and beside them the voltage band with its labels and under the last phase the axis. The
 * card's padding and border. Checked live.
 */
const HEADER_PX = 28 + 8 + 26;
const PHASE_EDGE_PX = 8 + 1 + 8;
const NAME_CURRENT_PX = 20 + 2 + 25;
const LINE_PX = 16;
const VOLTAGE_PX = 7 + 8 + 3 + 15;
const AXIS_PX = 2 + 14;
const PADDING_PX = 12 + 14 + 2;

/**
 * The compact layout's parts, each after the first with the 8 px gap before it: the header, the total's bar, the total's
 * chart at its own height when there is a total power sensor, and the phases' chips. Checked live.
 */
const COMPACT_HEADER_PX = 28 + 8 + 8;
const COMPACT_PLOT_PX = 46;
const COMPACT_CHIPS_PX = 8 + 26;

/** What the popup shows over a chart: whose it is, its periods, their unit and decimals, its scale's top and the voltages. */
interface TipChart {
    name: string;
    periods: Period[];
    unit: string;
    digits: number;
    max: number;
    voltages: Period[];
}

const px = (value: string) => parseFloat(value) || 0;

/** The parts the card itself puts in its ha-card, one after another. */
const CARD_PARTS = [".hd", ".total", ".phase"].map((part) => `:scope > ${part}`).join(", ");

@customElement("electricity-meter-card")
export class ElectricityMeterCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    /** Set by the dashboard: "grid" in a sections view. */
    @property({ attribute: false }) public layout?: string;
    @state() private config?: ElectricityMeterCardConfig;
    /** The window's periods by statistic id, from the recorder, and the sensors and window they were fetched for. */
    @state() private periods = new Map<string, Period[]>();
    private periodsFor = "";
    @state() private filled = 0;
    /** What each phase's chart grows by, comma-separated: to its numbers' height, and its share of the room left over. */
    @state() private grow = "";
    private fetchedFor = "";
    private fetchedAt = 0;
    private fetching = false;
    private timer?: number;
    private frame?: number;
    private readonly resizes = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(() => this.measureSoon());

    public static getConfigElement(): HTMLElement {
        return document.createElement("electricity-meter-card-editor");
    }

    /**
     * The first meter that has a current sensor per phase, by its sensors' names ending in 1, 2 and 3, or else any current
     * sensor alone, or one phase with none picked yet.
     */
    public static getStubConfig(hass?: HomeAssistant): Record<string, unknown> {
        const currents = Object.values(hass?.states ?? {})
            .filter((state) => state?.attributes.device_class === "current")
            .map((state) => state!.entity_id)
            .sort();
        const three = currents.find(
            (id) => id.endsWith("1") && currents.includes(`${id.slice(0, -1)}2`) && currents.includes(`${id.slice(0, -1)}3`),
        );
        const ids = three ? [1, 2, 3].map((n) => `${three.slice(0, -1)}${n}`) : currents.slice(0, 1);
        return { phases: (ids.length ? ids : [""]).map((current) => ({ current })) };
    }

    public setConfig(config: ElectricityMeterCardConfig): void {
        const phases = config?.phases;
        const number = (value: unknown) => value == null || (typeof value === "number" && Number.isFinite(value) && value > 0);
        if (
            !config ||
            !Array.isArray(phases) ||
            phases.length < 1 ||
            phases.length > 3 ||
            // A phase whose current sensor is still to be picked, as in the editor, shows no reading rather than an error.
            phases.some((phase) => !phase || typeof phase.current !== "string") ||
            !number(config.fuse) ||
            !number(config.nominal_voltage) ||
            !number(config.hours_to_show)
        ) {
            throw new Error(translate(browserLanguage(), "common.invalid_configuration"));
        }
        if (!validHeight(config)) throw new Error(translate(browserLanguage(), "common.invalid_height"));
        if (!validRowStep(config)) throw new Error(translate(browserLanguage(), "common.invalid_row_step"));
        this.config = { ...config, phases: phases.map((phase) => ({ ...phase })) };
    }

    /**
     * The card's height in 50 px units, unrounded. Home Assistant's layout editor turns it into the rows it sets when fit to
     * content is turned off (`ceil((size × 50 + 8) / 64)`, its compute-card-grid-size.ts), so the size of the rows the card
     * fills gives exactly those rows. Rounded up, 430 px became 450 and a row more. A pixel less, as 440 / 50 × 50 is a
     * hair over 440 in floating point, which its ceil also takes for a row more.
     */
    public getCardSize(): number {
        return (this.drawnHeight() - 1) / 50;
    }

    /**
     * The height the card is drawn at: held, its own height, never lower than its layout needs, or growing up to a limit, its
     * content's up to that limit.
     */
    private drawnHeight(): number {
        const held = heldHeight(this.config ?? {}, this.layout);
        if (this.compact) return held!.upTo ? this.compactHeight() : Math.max(held!.px, this.compactHeight());
        const content = this.filled || filledHeight(this.fullHeight(), this.config ?? {});
        return held && !held.upTo ? held.px : Math.min(content, held?.px ?? Infinity);
    }

    public getGridOptions(): Record<string, unknown> {
        // At 12 columns the card is at least a section's 320 px, the narrowest at which the voltage labels stay on one line.
        // Its least rows are the compact layout's, which it takes when held lower than the full layout needs.
        return { columns: 12, min_columns: 12, rows: "auto", min_rows: gridMinRows(this.compactHeight()) };
    }

    /** Whether the card is held lower than its full layout needs, so it shows its compact layout. */
    private get compact(): boolean {
        const held = heldHeight(this.config ?? {}, this.layout);
        return held !== undefined && held.px < this.fullHeight();
    }

    /** The height the layout shown needs, from the configuration alone. */
    private minimumHeight(): number {
        return this.compact ? this.compactHeight() : this.fullHeight();
    }

    /** The compact layout's height from its configuration alone, with its chart at its own height. */
    private compactHeight(): number {
        return PADDING_PX + COMPACT_HEADER_PX + (this.totalPower ? 8 + COMPACT_PLOT_PX : 0) + COMPACT_CHIPS_PX;
    }

    /** The full layout's height from its configuration alone, with no room left over given to the charts. */
    private fullHeight(): number {
        const phases = this.config?.phases ?? [];
        return phases.reduce((sum, phase, i) => {
            const numbers = NAME_CURRENT_PX + (phase.power ? LINE_PX : 0) + LINE_PX;
            const side = PLOT_PX + (phase.voltage ? VOLTAGE_PX : 0) + (i === phases.length - 1 ? AXIS_PX : 0);
            return sum + PHASE_EDGE_PX + Math.max(numbers, side);
        }, PADDING_PX + HEADER_PX);
    }

    private get fuse(): number {
        return this.config?.fuse ?? DEFAULT_FUSE;
    }

    private get nominal(): number {
        return this.config?.nominal_voltage ?? DEFAULT_NOMINAL_VOLTAGE;
    }

    private get hours(): number {
        return this.config?.hours_to_show ?? DEFAULT_HOURS;
    }

    /** The total power's sensor: the configured one, or with one phase that phase's power. */
    private get totalPower(): string | undefined {
        return this.config?.power || (this.config?.phases.length === 1 ? this.config.phases[0]!.power : undefined);
    }

    private get watched(): string[] {
        const phases = this.config?.phases ?? [];
        return [...phases.flatMap((p) => [p.current, p.voltage, p.power]), this.totalPower].filter(Boolean) as string[];
    }

    public connectedCallback(): void {
        super.connectedCallback();
        this.timer = window.setInterval(() => {
            const every = periodOf(this.hours).name === "5minute" ? REFETCH_SHORT_MS : REFETCH_LONG_MS;
            if (Date.now() - this.fetchedAt >= every) this.fetchedFor = "";
            this.requestUpdate();
        }, 60_000);
        // A popup opened by a tap stays until a tap somewhere else, as a finger lifted leaves the chart at once.
        document.addEventListener("pointerdown", this.tapElsewhere, true);
        // A card moved in edit mode is disconnected and connected again, and its observers start over at the next render.
        this.requestUpdate();
    }

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        window.clearInterval(this.timer);
        document.removeEventListener("pointerdown", this.tapElsewhere, true);
        this.resizes?.disconnect();
        cancelAnimationFrame(this.frame ?? 0);
    }

    protected shouldUpdate(changed: PropertyValues): boolean {
        if (changed.size > 1 || !changed.has("hass")) return true;
        const old = changed.get("hass") as HomeAssistant | undefined;
        if (!old || !this.hass || old.language !== this.hass.language) return true;
        return this.watched.some((entity) => old.states[entity] !== this.hass!.states[entity]) || !this.fetchedFor;
    }

    /** The sensors whose statistics the card shows, comma-separated. */
    private get statisticIds(): string {
        const phases = this.config?.phases ?? [];
        // The compact layout draws no voltage.
        const voltage = (p: PhaseConfig) => (this.compact ? undefined : p.voltage);
        return [...phases.flatMap((p) => [p.current, voltage(p)]), this.totalPower].filter(Boolean).join(",");
    }

    /** What the statistics are fetched for: the sensors and the window. */
    private get fetchKey(): string {
        return `${this.statisticIds}|${this.hours}`;
    }

    /** A sensor's periods, only while they were fetched for the sensors and window set now, so a change never draws old ones. */
    private series(id: string | undefined): Period[] {
        return (id && this.periodsFor === this.fetchKey && this.periods.get(id)) || [];
    }

    protected willUpdate(): void {
        if (!this.hass || !this.config) return;
        if (this.fetchKey !== this.fetchedFor && !this.fetching) void this.fetchPeriods(this.fetchKey, this.statisticIds);
    }

    /** The recorder's mean, lowest and highest value of each current, voltage and the total power over the window. */
    private async fetchPeriods(key: string, ids: string): Promise<void> {
        if (!this.hass) return;
        if (!ids) {
            this.fetchedFor = key;
            return;
        }
        this.fetching = true;
        const now = Date.now();
        try {
            const rows = await this.hass.callWS<Record<string, StatisticRow[]>>({
                type: "recorder/statistics_during_period",
                start_time: new Date(now - this.hours * 3_600_000).toISOString(),
                statistic_ids: ids.split(","),
                period: periodOf(this.hours).name,
                types: ["mean", "min", "max"],
                units: STATISTIC_UNITS,
            });
            this.periods = new Map(Object.entries(rows).map(([id, list]) => [id, periodsOf(list)]));
            this.periodsFor = key;
        } catch (error) {
            // Without statistics the card still shows the readings now, so it carries on and tries again later.
            console.warn("electricity-meter-card: no statistics", error);
        } finally {
            this.fetchedFor = key;
            this.fetchedAt = now;
            this.fetching = false;
            // The settings changed while this was fetched, so the window set now is fetched at once.
            if (key !== this.fetchKey) this.requestUpdate();
        }
    }

    protected updated(): void {
        const card = this.renderRoot.querySelector("ha-card");
        if (card) this.resizes?.observe(card);
        this.measureSoon();
    }

    private measureSoon(): void {
        cancelAnimationFrame(this.frame ?? 0);
        this.frame = requestAnimationFrame(() => this.fillRows());
    }

    /**
     * Each chart first grows to its phase's numbers, where they are taller than the chart and what is under it, so a phase
     * has no empty room beside its numbers. In a sections view whose rows are left automatic, the card then takes the whole
     * rows its content needs, or the half rows with `row_step: half`. Held to rows set in the layout tab or to a height, it
     * has all the room it is held to beyond its content, as the charts are the part that grows to fill a held card. That
     * room is shared between the charts.
     */
    private fillRows(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (!card || !card.clientWidth || !this.config) return;
        if (this.compact) {
            // Held to a height, the compact layout's chart takes the room by itself.
            if (this.filled) this.filled = 0;
            if (this.grow) this.grow = "";
            return;
        }
        const scale = drawnScale(card);
        const style = getComputedStyle(card);
        let content = px(style.borderTopWidth) + px(style.borderBottomWidth) + px(style.paddingTop) + px(style.paddingBottom);
        const parts = [...card.querySelectorAll<HTMLElement>(CARD_PARTS)];
        const growth: number[] = [];
        for (const part of parts) {
            const partStyle = getComputedStyle(part);
            let height = part.getBoundingClientRect().height / scale;
            if (part.classList.contains("phase")) {
                // A phase's own height, without what its chart has grown by.
                const numbers = part.querySelector<HTMLElement>(".now")!.getBoundingClientRect().height / scale;
                const side = part.querySelector<HTMLElement>(".side")!.getBoundingClientRect().height / scale;
                const plot = part.querySelector<HTMLElement>(".plot")!.getBoundingClientRect().height / scale;
                const sideOwn = side - (plot - PLOT_PX);
                const own = Math.max(numbers, sideOwn);
                height += own - Math.max(numbers, side);
                growth.push(own - sideOwn);
            }
            content += px(partStyle.marginTop) + height + px(partStyle.marginBottom);
        }
        content += Math.max(0, parts.length - 1) * px(style.rowGap);
        const limit = fillLimit(this.config, this.layout, this.minimumHeight());
        const held = !limit && Boolean(filledStyle(this.config, this.layout, this.minimumHeight(), 0));
        const filled = limit ? filledHeight(content, this.config, limit) : 0;
        const spare = limit ? spareRoom(filled, content) : held ? spareRoom(card.getBoundingClientRect().height / scale, content) : 0;
        const grow = chartGrowth(growth, spare).join(",");
        if (filled !== this.filled) this.filled = filled;
        if (grow !== this.grow) this.grow = grow;
    }

    private cardStyle(): string {
        const held = heldHeight(this.config!, this.layout);
        // Growing up to a limit, the compact layout is only as high as its content, as a card held there would leave room
        // under the chips when there is no chart to take it.
        if (this.compact) return held!.upTo ? `max-height: ${held!.px}px` : `height: ${this.drawnHeight()}px`;
        const style = filledStyle(this.config!, this.layout, this.minimumHeight(), this.filled);
        // Held to rows set in the layout tab, the card is also held to their height itself, as the layout editor's preview
        // gives its `height: 100%` no height to fill.
        const rows = this.layout === "grid" && held && !held.upTo ? `min-height: ${held.px}px` : "";
        return [style, rows].filter(Boolean).join("; ");
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.config || !this.hass) return nothing;
        const now = Date.now();
        const start = now - this.hours * 3_600_000;
        const phases = this.config.phases;
        if (this.compact) {
            return html`<ha-card class="compact" style=${this.cardStyle()}>
                ${this.header(phases, true)} ${this.totalPower ? this.totalChart(start, now) : nothing}
                <div class="chips">${phases.map((phase, index) => this.chip(phase, index))}</div>
                <div class="marker" hidden></div>
                <div class="tip" role="tooltip" hidden></div>
            </ha-card>`;
        }
        return html`<ha-card style=${this.cardStyle()}>
            ${this.header(phases)} ${phases.map((phase, index) => this.phase(phase, index, index === phases.length - 1, start, now))}
            <div class="marker" hidden></div>
            <div class="tip" role="tooltip" hidden></div>
        </ha-card>`;
    }

    /** The title, the total power and its bar against the most the fuse allows, with its maximum under it but in the compact layout, whose chart says it. */
    private header(phases: PhaseConfig[], compact = false): TemplateResult {
        const states = this.hass!.states;
        const total = this.totalPower
            ? reading(states[this.totalPower], "power")
            : phases.every((p) => p.power)
              ? phases.reduce<number | null>((sum, p) => {
                    const value = reading(states[p.power!], "power");
                    return sum === null || value === null ? null : sum + value;
                }, 0)
              : null;
        const max = maxPower(phases.length, this.fuse, this.nominal);
        const peak = this.totalPower ? peakOf(this.series(this.totalPower)) : undefined;
        const top = Math.max(peak?.max ?? 0, total ?? 0);
        const title = this.config!.title ?? this.text("common.title");
        return html`<div class="hd">
                <div class="hd-title">
                    <ha-icon icon=${this.config!.icon || "mdi:transmission-tower"}></ha-icon>
                    <span title=${title}>${title}</span>
                </div>
                <div class="hd-total">${total === null ? "–" : this.number(total, 2)}<small>kW</small></div>
            </div>
            <div class="total">
                <div class="hbar">
                    <div class="clip">
                        <div class="fill ${total === null ? "" : level(total, max)}" style="width: ${this.fillSize(total, max)}"></div>
                    </div>
                    ${peak ? html`<div class="tick" style="left: ${this.fillSize(top, max)}"></div>` : nothing}
                </div>
                ${
                    compact
                        ? nothing
                        : html`<div class="labels">
                              <span>
                                  ${
                                      peak
                                          ? this.format("common.peak_total", {
                                                power: `${this.number(top, 1)} kW`,
                                                time: this.time(peak.max >= (total ?? 0) ? peak.start : Date.now()),
                                            })
                                          : nothing
                                  }
                              </span>
                              <span>${this.number(max, 1)} kW</span>
                          </div>`
                }
            </div>`;
    }

    private phase(phase: PhaseConfig, index: number, last: boolean, start: number, now: number): TemplateResult {
        const states = this.hass!.states;
        const current = phase.current ? reading(states[phase.current], "current") : null;
        const power = phase.power ? reading(states[phase.power], "power") : null;
        const currents = this.series(phase.current);
        const top = Math.max(peakOf(currents)?.max ?? 0, current ?? 0);
        const name = phase.name || `L${index + 1}`;
        const grow = Number(this.grow.split(",")[index]) || 0;
        return html`<div class="phase" style="--em-phase: var(--em-phase-${index + 1}); --em-grow: ${grow}px">
            <div class="now">
                <div class="name">${name}</div>
                <div class="current ${current === null ? "" : level(current, this.fuse)}">
                    ${current === null ? "–" : `${this.number(current, 1)} A`}
                </div>
                ${power === null ? nothing : html`<div class="sub">${this.power(power)}</div>`}
                ${
                    currents.length || current !== null
                        ? html`<div class="sub">${this.format("common.peak_phase", { current: `${this.number(top, 1)} A` })}</div>`
                        : nothing
                }
            </div>
            <div class="vbar">
                <div class="clip">
                    <div
                        class="fill ${current === null ? "" : level(current, this.fuse)}"
                        style="height: ${this.fillSize(current, this.fuse)}"
                    ></div>
                </div>
                ${currents.length ? html`<div class="tick" style="bottom: ${this.fillSize(top, this.fuse)}"></div>` : nothing}
            </div>
            <div class="side">
                ${this.chart(phase, name, currents, start, now)} ${last ? this.axis(start, now) : nothing}
                ${phase.voltage ? this.voltage(phase.voltage) : nothing}
            </div>
        </div>`;
    }

    private chart(phase: PhaseConfig, name: string, currents: Period[], start: number, now: number): TemplateResult {
        const period = periodOf(this.hours).ms;
        const span = now - start;
        const x = (p: ChartPoint) => (((p.at - start) / span) * 100).toFixed(2);
        const y = (value: number) => ((1 - share(value, 0, this.fuse)) * 100).toFixed(2);
        const live = phase.current ? reading(this.hass!.states[phase.current], "current") : null;
        const runs = chartRuns(currents, period, start, now, live);
        const step = gridStep(this.fuse);
        const lines = [];
        for (let amps = step; amps < this.fuse; amps += step)
            lines.push(svg`<line class="grid" x1="0" x2="100" y1=${y(amps)} y2=${y(amps)} />`);
        for (const quarter of [1, 2, 3]) lines.push(svg`<line class="grid" y1="0" y2="100" x1=${quarter * 25} x2=${quarter * 25} />`);
        const chart: TipChart = { name, periods: currents, unit: "A", digits: 1, max: this.fuse, voltages: this.series(phase.voltage) };
        return html`<div
            class="plot"
            @pointermove=${(event: PointerEvent) => this.tip(event, chart, start, span)}
            @pointerdown=${(event: PointerEvent) => this.tip(event, chart, start, span)}
            @pointerleave=${(event: PointerEvent) => event.pointerType !== "touch" && this.hideTip()}
            @pointercancel=${this.hideTip}
        >
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                ${lines}
                ${
                    this.config!.show_range !== false
                        ? runs.map(
                              (run) =>
                                  svg`<path class="range" d="M${run.map((p) => `${x(p)},${y(p.max)}`).join("L")}L${[...run]
                                      .reverse()
                                      .map((p) => `${x(p)},${y(p.min)}`)
                                      .join("L")}Z" />`,
                          )
                        : nothing
                }
                ${runs.map((run) => svg`<polyline class="mean" points=${run.map((p) => `${x(p)},${y(p.mean)}`).join(" ")} />`)}
            </svg>
            <span class="scale">${this.number(this.fuse, 0)} A</span>
        </div>`;
    }

    /** The compact layout's chart of the total power over the window, scaled to the most the fuse allows, the line over a faint fill. */
    private totalChart(start: number, now: number): TemplateResult {
        const periods = this.series(this.totalPower);
        const max = maxPower(this.config!.phases.length, this.fuse, this.nominal);
        const period = periodOf(this.hours).ms;
        const span = now - start;
        const x = (p: ChartPoint) => (((p.at - start) / span) * 100).toFixed(2);
        const y = (value: number) => ((1 - share(value, 0, max)) * 100).toFixed(2);
        const live = reading(this.hass!.states[this.totalPower!], "power");
        const runs = chartRuns(periods, period, start, now, live);
        const top = Math.max(peakOf(periods)?.max ?? 0, live ?? 0);
        const chart: TipChart = { name: this.text("common.total"), periods, unit: "kW", digits: 2, max, voltages: [] };
        return html`<div
            class="plot total-plot"
            @pointermove=${(event: PointerEvent) => this.tip(event, chart, start, span)}
            @pointerdown=${(event: PointerEvent) => this.tip(event, chart, start, span)}
            @pointerleave=${(event: PointerEvent) => event.pointerType !== "touch" && this.hideTip()}
            @pointercancel=${this.hideTip}
        >
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                ${[0.25, 0.5, 0.75].map((q) => svg`<line class="grid" x1="0" x2="100" y1=${y(max * q)} y2=${y(max * q)} />`)}
                ${runs.map((run) => svg`<polygon class="area" points="${x(run[0]!)},100 ${run.map((p) => `${x(p)},${y(p.mean)}`).join(" ")} ${x(run[run.length - 1]!)},100" />`)}
                ${runs.map((run) => svg`<polyline class="mean" points=${run.map((p) => `${x(p)},${y(p.mean)}`).join(" ")} />`)}
            </svg>
            <span class="scale"
                >${
                    periods.length
                        ? this.format("common.compact_scale", { hours: this.number(this.hours, 0), power: `${this.number(top, 1)} kW` })
                        : `${this.number(this.hours, 0)} h`
                }</span
            >
        </div>`;
    }

    /** A phase in the compact layout: its name and current on a chip whose background fills to the current's share of the fuse, its maximum as notches at the chip's edges. */
    private chip(phase: PhaseConfig, index: number): TemplateResult {
        const current = phase.current ? reading(this.hass!.states[phase.current], "current") : null;
        const currents = this.series(phase.current);
        const top = Math.max(peakOf(currents)?.max ?? 0, current ?? 0);
        const loaded = current === null ? "" : level(current, this.fuse);
        return html`<div class="chip" style="--em-phase: var(--em-phase-${index + 1})">
            <div class="clip">
                <div class="fill ${loaded}" style="width: ${this.fillSize(current, this.fuse)}"></div>
            </div>
            ${currents.length ? html`<div class="tick" style="left: ${this.fillSize(top, this.fuse)}"></div>` : nothing}
            <div class="chip-text">
                <span class="name">${phase.name || `L${index + 1}`}</span>
                <span class="current">${current === null ? "–" : `${this.number(current, 1)} A`}</span>
            </div>
        </div>`;
    }

    /** The hours under the last phase's chart: the window's start, its quarters and now. */
    private axis(start: number, now: number): TemplateResult {
        const hour = (at: number) => String(new Date(at).getHours()).padStart(2, "0");
        return html`<div class="axis">${[0, 1, 2, 3, 4].map((q) => html`<span>${hour(start + ((now - start) * q) / 4)}</span>`)}</div>`;
    }

    private voltage(entity: string): TemplateResult {
        const now = reading(this.hass!.states[entity], "voltage");
        const range = rangeOf(this.series(entity), now);
        const low = this.nominal * (1 - VOLTAGE_SCALE);
        const high = this.nominal * (1 + VOLTAGE_SCALE);
        const at = (volts: number) => share(volts, low, high) * 100;
        const voltLevel: Level | "" = now === null ? "" : voltageLevel(now, this.nominal);
        return html`<div class="vband">
                <div class="mark limit" style="left: ${at(this.nominal * (1 - VOLTAGE_TOLERANCE))}%"></div>
                <div class="mark" style="left: ${at(this.nominal)}%"></div>
                <div class="mark limit" style="left: ${at(this.nominal * (1 + VOLTAGE_TOLERANCE))}%"></div>
                ${range ? html`<div class="range" style="left: ${at(range.min)}%; width: ${at(range.max) - at(range.min)}%"></div>` : nothing}
                ${now === null ? nothing : html`<div class="dot" style="left: ${at(now)}%"></div>`}
            </div>
            <div class="vlabels">
                <span class=${voltLevel === "ok" ? "" : voltLevel}>
                    ${now === null ? this.text("common.no_data") : this.format("common.voltage_now", { voltage: `${this.number(now, 0)} V` })}
                </span>
                ${
                    range
                        ? html`<span
                              >${this.format("common.voltage_range", {
                                  hours: this.number(this.hours, 0),
                                  min: this.number(range.min, 0),
                                  max: `${this.number(range.max, 0)} V`,
                              })}</span
                          >`
                        : nothing
                }
            </div>`;
    }

    /**
     * The popup over a chart: the period nearest the pointer, its mean, its range and a phase's voltage in it, and a line
     * down the chart at that period with a dot on its mean. Drawn by hand, not with the redraw of the card, as it follows
     * every movement of the pointer.
     */
    private tip(event: PointerEvent, chart: TipChart, start: number, span: number): void {
        const currents = chart.periods;
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const tip = card?.querySelector<HTMLElement>(":scope > .tip");
        const marker = card?.querySelector<HTMLElement>(":scope > .marker");
        const plot = event.currentTarget as HTMLElement;
        if (!card || !tip || !marker || !currents.length) return;
        const period = periodOf(this.hours).ms;
        const box = plot.getBoundingClientRect();
        const left = box.left + plot.clientLeft;
        const width = plot.clientWidth || box.width;
        const top = box.top + plot.clientTop;
        const height = plot.clientHeight || box.height;
        const at = start + ((event.clientX - left) / width) * span;
        let nearest = currents[0]!;
        for (const p of currents) if (Math.abs(p.start + period / 2 - at) < Math.abs(nearest.start + period / 2 - at)) nearest = p;
        // The marker and the popup are placed from inside the card's border.
        const cardBox = card.getBoundingClientRect();
        const originLeft = cardBox.left + card.clientLeft;
        const originTop = cardBox.top + card.clientTop;
        const x = left - originLeft + ((nearest.start + period / 2 - start) / span) * width;
        marker.style.left = `${x}px`;
        marker.style.top = `${top - originTop}px`;
        marker.style.height = `${height}px`;
        const dot = document.createElement("b");
        dot.style.top = `${(1 - share(nearest.mean, 0, chart.max)) * 100}%`;
        marker.replaceChildren(document.createElement("span"), dot);
        marker.hidden = false;
        const voltage = chart.voltages.find((p) => p.start === nearest.start);
        const value = (v: number) => this.number(v, chart.digits);
        const lines = [
            `${chart.name} · ${this.time(nearest.start)}–${this.time(nearest.start + period)}`,
            this.format("common.tip_mean", { value: `${value(nearest.mean)} ${chart.unit}` }),
            this.format("common.tip_range", { min: value(nearest.min), max: `${value(nearest.max)} ${chart.unit}` }),
            ...(voltage ? [`${this.number(voltage.mean, 0)} V (${this.number(voltage.min, 0)}–${this.number(voltage.max, 0)})`] : []),
        ];
        tip.replaceChildren(...lines.map((line) => Object.assign(document.createElement("div"), { textContent: line })));
        tip.hidden = false;
        const half = tip.offsetWidth / 2;
        tip.style.left = `${Math.min(card.clientWidth - half - 4, Math.max(half + 4, x))}px`;
        tip.style.top = `${box.top - originTop - 6}px`;
    }

    /**
     * A fill's size on its bar, or its maximum tick's place: its share of the bar, never shorter than the rounding, or nothing
     * at all with no reading or none drawn. The fill is always there, so a change from nothing slides like any other. The tick
     * takes the same least size, as the maximum is never below the reading now, so the tick never sits under the fill's end.
     */
    private fillSize(value: number | null, max: number): string {
        return value === null || value <= 0 ? "0px" : `max(${share(value, 0, max) * 100}%, var(--em-radius))`;
    }

    private readonly tapElsewhere = (event: PointerEvent): void => {
        const plots = [...this.renderRoot.querySelectorAll(".plot")];
        if (!event.composedPath().some((target) => plots.includes(target as Element))) this.hideTip();
    };

    private readonly hideTip = (): void => {
        for (const part of this.renderRoot.querySelectorAll<HTMLElement>("ha-card > .tip, ha-card > .marker")) part.hidden = true;
    };

    private get language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    private text(key: string): string {
        return translate(this.language, key);
    }

    private format(key: string, values: Record<string, string>): string {
        return this.text(key).replace(/\{(\w+)\}/g, (match, name: string) => values[name] ?? match);
    }

    private number(value: number, digits: number): string {
        return new Intl.NumberFormat(this.language, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
    }

    /** Power in watts below a kilowatt, in kilowatts from one up. */
    private power(kw: number): string {
        return kw < 1 ? `${this.number(kw * 1000, 0)} W` : `${this.number(kw, 2)} kW`;
    }

    private time(at: number): string {
        return new Intl.DateTimeFormat(this.language, { hour: "2-digit", minute: "2-digit" }).format(at);
    }

    static get styles(): CSSResultGroup {
        return css`
            :host {
                display: block;
                --em-phase-1: #f39c12;
                --em-phase-2: #3d8bfd;
                --em-phase-3: #a66bff;
                --em-track: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                /* The charts' faint ground, edge and grid, so a flat line still reads as a chart. */
                --em-plot-bg: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                --em-plot-border: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
                --em-plot-grid: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                --em-radius: 4px;
                --em-plot-radius: 7px;
                --em-slide: 0.6s;
                --em-ok: var(--success-color, #43a047);
                --em-warn: var(--warning-color, #ffa600);
                --em-alert: var(--error-color, #db4437);
            }
            ha-card {
                position: relative;
                display: flex;
                flex-direction: column;
                gap: 8px;
                padding: 12px 16px 14px;
                box-sizing: border-box;
                transition: none;
                container-type: inline-size;
            }
            small {
                margin-left: 2px;
                font-size: 12px;
                line-height: 1;
                font-weight: 400;
                color: var(--secondary-text-color);
            }
            .hd {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                min-width: 0;
            }
            .hd-title {
                display: flex;
                align-items: center;
                gap: 8px;
                min-width: 0;
                font-size: 16px;
                line-height: 24px;
                font-weight: 500;
            }
            .hd-title span {
                overflow: hidden;
                text-overflow: ellipsis;
                white-space: nowrap;
            }
            .hd-title ha-icon {
                flex: none;
                color: var(--state-icon-color);
                --mdc-icon-size: 20px;
            }
            .hd-total {
                font-size: 22px;
                line-height: 28px;
                font-weight: 500;
                white-space: nowrap;
                font-variant-numeric: tabular-nums;
            }
            .hbar {
                position: relative;
                height: 8px;
                border-radius: var(--em-radius);
                background: var(--em-track);
            }
            /* A bar slides to a new value and fades to a new colour, unless the viewer has asked for less motion. */
            .fill {
                transition:
                    width var(--em-slide) ease-out,
                    height var(--em-slide) ease-out,
                    background-color var(--em-slide) ease-out;
            }
            .tick {
                transition:
                    left var(--em-slide) ease-out,
                    bottom var(--em-slide) ease-out;
            }
            @media (prefers-reduced-motion: reduce) {
                .fill,
                .tick {
                    transition: none;
                }
            }
            /* A current meter's border, as a shadow so the fill covers it. */
            .vbar,
            .chip {
                box-shadow: inset 0 0 0 1px var(--em-plot-border);
            }
            /* The track's shape cuts the fill, so it is rounded where it starts. A fill is never shorter than the rounding, or
               a low reading would draw as a flat line with no rounding to see. The tick stays outside the clip. */
            .hbar .clip,
            .vbar .clip,
            .chip .clip {
                position: absolute;
                inset: 0;
                overflow: hidden;
                border-radius: var(--em-radius);
            }
            .hbar .fill {
                position: absolute;
                inset: 0 auto 0 0;
            }
            .hbar .tick {
                position: absolute;
                top: -3px;
                bottom: -3px;
                width: 2px;
                margin-left: -1px;
                border-radius: 1px;
                background: var(--primary-text-color);
                opacity: 0.75;
            }
            .labels,
            .vlabels,
            .axis {
                display: flex;
                justify-content: space-between;
                gap: 8px;
                font-size: 11px;
                line-height: 15px;
                color: var(--secondary-text-color);
                font-variant-numeric: tabular-nums;
            }
            .labels {
                margin-top: 3px;
            }
            .fill.ok {
                background: var(--em-ok);
            }
            .fill.warn {
                background: var(--em-warn);
            }
            .fill.alert {
                background: var(--em-alert);
            }
            .phase {
                display: grid;
                grid-template-columns: 70px 20px minmax(0, 1fr);
                gap: 10px;
                align-items: start;
                padding-top: 8px;
                border-top: 1px solid var(--divider-color);
            }
            .now .name {
                display: flex;
                align-items: center;
                gap: 6px;
                font-weight: 500;
                line-height: 20px;
            }
            .now .name::before {
                content: "";
                flex: none;
                width: 8px;
                height: 8px;
                border-radius: 50%;
                background: var(--em-phase);
            }
            .now .current {
                margin-top: 2px;
                font-size: 20px;
                font-weight: 500;
                line-height: 25px;
                white-space: nowrap;
                font-variant-numeric: tabular-nums;
            }
            .now .current.warn {
                color: var(--em-warn);
            }
            .now .current.alert {
                color: var(--em-alert);
            }
            .now .sub {
                font-size: 12px;
                line-height: 16px;
                color: var(--secondary-text-color);
                font-variant-numeric: tabular-nums;
            }
            .vbar,
            .plot {
                height: calc(${PLOT_PX}px + var(--em-grow, 0px));
            }
            .vbar {
                position: relative;
                border-radius: var(--em-radius);
                background: var(--em-track);
            }
            .vbar .fill {
                position: absolute;
                inset: auto 0 0 0;
            }
            .vbar .tick {
                position: absolute;
                left: -3px;
                right: -3px;
                height: 2px;
                margin-bottom: -1px;
                border-radius: 1px;
                background: var(--primary-text-color);
                opacity: 0.75;
            }
            .plot {
                position: relative;
                box-sizing: border-box;
                overflow: hidden;
                border: 1px solid var(--em-plot-border);
                border-radius: var(--em-plot-radius);
                background: var(--em-plot-bg);
                cursor: crosshair;
                touch-action: pan-y;
            }
            .plot svg {
                position: absolute;
                inset: 0;
                width: 100%;
                height: 100%;
                display: block;
            }
            .plot line.grid {
                stroke: var(--em-plot-grid);
                stroke-width: 1;
                vector-effect: non-scaling-stroke;
            }
            .plot path.range {
                fill: var(--em-phase);
                opacity: 0.22;
            }
            .plot polyline.mean {
                fill: none;
                stroke: var(--em-phase);
                stroke-width: 1.6;
                stroke-linejoin: round;
                vector-effect: non-scaling-stroke;
            }
            .plot .scale {
                position: absolute;
                top: 1px;
                left: 4px;
                font-size: 10px;
                color: var(--secondary-text-color);
                pointer-events: none;
            }
            .axis {
                margin: 2px 1px 0;
                font-size: 10px;
                line-height: 14px;
            }
            .vband {
                position: relative;
                height: 8px;
                margin-top: 7px;
                border-radius: var(--em-radius);
                background: var(--em-track);
            }
            .vband .range {
                position: absolute;
                inset: 0 auto;
                border-radius: var(--em-radius);
                background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
            }
            .vband .dot {
                position: absolute;
                top: -3px;
                width: 4px;
                height: 14px;
                margin-left: -2px;
                border-radius: 2px;
                background: var(--primary-text-color);
            }
            .vband .mark {
                position: absolute;
                top: -2px;
                bottom: -2px;
                width: 1px;
                background: color-mix(in srgb, var(--primary-text-color) 30%, transparent);
            }
            .vband .mark.limit {
                background: var(--em-alert);
                opacity: 0.6;
            }
            .vlabels {
                margin-top: 3px;
            }
            .vlabels .warn {
                color: var(--em-warn);
            }
            .vlabels .alert {
                color: var(--em-alert);
            }
            .tip {
                position: absolute;
                z-index: 2;
                transform: translate(-50%, -100%);
                pointer-events: none;
                white-space: nowrap;
                padding: 4px 8px;
                border-radius: 6px;
                font-size: 12px;
                line-height: 1.4;
                background: var(--card-background-color, #fff);
                color: var(--primary-text-color);
                border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
            }
            .tip[hidden],
            .marker[hidden] {
                display: none;
            }
            /* The hovered period's line down the chart and the dot on its mean. */
            .marker {
                position: absolute;
                z-index: 1;
                width: 0;
                pointer-events: none;
            }
            .marker span {
                position: absolute;
                inset: 0 auto 0 -0.5px;
                width: 1px;
                background: color-mix(in srgb, var(--primary-text-color) 45%, transparent);
            }
            .marker b {
                position: absolute;
                left: -3.5px;
                width: 7px;
                height: 7px;
                margin-top: -3.5px;
                border-radius: 50%;
                background: var(--primary-text-color);
                box-shadow: 0 0 0 2px var(--card-background-color, #fff);
            }
            /* The compact layout: held to a height, its chart takes whatever room the header and the chips leave. */
            ha-card.compact .hd-total {
                font-size: 26px;
            }
            ha-card.compact .total-plot {
                flex: 1 1 auto;
                height: auto;
                min-height: ${COMPACT_PLOT_PX}px;
            }
            .total-plot polygon.area {
                fill: var(--primary-color);
                opacity: 0.18;
            }
            .total-plot polyline.mean {
                stroke: var(--primary-color);
            }
            .chips {
                display: flex;
                gap: 6px;
            }
            .chip {
                position: relative;
                flex: 1 1 0;
                min-width: 0;
                height: 26px;
                border-radius: var(--em-radius);
                background: var(--em-track);
            }
            .chip .fill {
                position: absolute;
                inset: 0 auto 0 0;
            }
            /* A faint fill, so the current stays readable on it, louder as the level rises. */
            .chip .fill.ok {
                background: color-mix(in srgb, var(--em-ok) 30%, transparent);
            }
            .chip .fill.warn {
                background: color-mix(in srgb, var(--em-warn) 38%, transparent);
            }
            .chip .fill.alert {
                background: color-mix(in srgb, var(--em-alert) 42%, transparent);
            }
            /* The maximum as notches at the chip's top and bottom edges, clear of the text between them. */
            .chip .tick {
                position: absolute;
                z-index: 1;
                top: -2px;
                bottom: -2px;
                width: 2px;
                margin-left: -1px;
                background: linear-gradient(
                    var(--primary-text-color) 0 6px,
                    transparent 6px calc(100% - 6px),
                    var(--primary-text-color) calc(100% - 6px)
                );
                opacity: 0.75;
            }
            .chip-text {
                position: absolute;
                inset: 0;
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 6px;
                padding: 0 8px;
                font-size: 13px;
                line-height: 26px;
                white-space: nowrap;
            }
            .chip-text .name {
                display: flex;
                align-items: center;
                gap: 5px;
                min-width: 0;
                overflow: hidden;
                text-overflow: ellipsis;
                color: var(--secondary-text-color);
            }
            .chip-text .name::before {
                content: "";
                flex: none;
                width: 7px;
                height: 7px;
                border-radius: 50%;
                background: var(--em-phase);
            }
            /* In the text's own colour, as the fill already shows the level and a coloured number on it reads poorly in a light theme. */
            .chip-text .current {
                font-weight: 500;
                font-variant-numeric: tabular-nums;
            }
            /* Under 380 px of card the gaps and the big numbers shrink, so the charts keep their room. */
            @container (max-width: 346px) {
                .phase {
                    gap: 8px;
                }
                .now .current {
                    font-size: 17px;
                }
                .hd-total {
                    font-size: 18px;
                }
            }
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "electricity-meter-card": ElectricityMeterCard;
    }
}
