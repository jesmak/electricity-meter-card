/**
 * A dashboard card for an electricity meter's phases: each phase's current against the main fuse, its voltage within the
 * standard's band and its power, now and over a window of hours from the recorder's statistics, under the total power
 * against what the fuse allows. In three layouts: full, compact and a line.
 */
import { LitElement, css, html, nothing, svg } from "lit";
import type { CSSResultGroup, PropertyValues, TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import "./editor";
import type { HomeAssistant, StatisticRow } from "./hass";
import { idsInfo, lookHeader, lookLine, lookMessage, lookPlot, lookTip, nothingToShow, problem } from "./look";
import { browserLanguage, translate } from "./localize/localize";
import {
    DEFAULT_FUSE,
    DEFAULT_HOURS,
    DEFAULT_NOMINAL_VOLTAGE,
    STATISTIC_UNITS,
    VOLTAGE_SCALE,
    VOLTAGE_TOLERANCE,
    chartRuns,
    gridStep,
    iconOf,
    level,
    maxPower,
    peakOf,
    periodOf,
    periodsOf,
    rangeOf,
    reading,
    runsOf,
    share,
    stackedOf,
    stackOf,
    statisticIdsOf,
    totalPowerOf,
    voltageLevel,
} from "./meter";
import type { ChartPoint, Level, Period } from "./meter";
import { CHART_LEAST, LAYOUTS, hasTotal, heightOf, leastHeight, rowRange, rowsFor, rowsOf } from "./size";
import type { Layout } from "./size";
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

/** The options the card had before its layouts, which now say nothing. */
const REMOVED_OPTIONS = ["height_mode", "max_height", "row_step"];

/** Under this card width the padding is 12 px rather than 16. */
const NARROW_PX = 400;
/** The gap between the compact chart's window and its legend, so they don't read as one. */
const PLATE_GAP = 6;
/** The popup's gap from the chart or the line it belongs to, and its least gap from the card's edge. */
const TIP_GAP = 6;
const TIP_EDGE = 4;

/** A chart lower than this has no room for a message's icon above its text. */
const MESSAGE_PX = 52;

const MAX_ICON = "mdi:format-vertical-align-top";

/** A line of the popup, with the dot of a phase's colour in front of it when it is that phase's. */
type TipLine = string | { text: string; phase: number };

/** What the popup shows over a chart: its lines for the period nearest the pointer, and where its dot sits. */
interface TipChart {
    periods: Period[];
    max: number;
    lines: (period: Period, end: number) => TipLine[];
}

@customElement("electricity-meter-card")
export class ElectricityMeterCard extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    /** Set by the dashboard: "grid" in a sections view. */
    @property({ attribute: false }) public layout?: string;
    @state() private config?: ElectricityMeterCardConfig;
    /** The window's periods by statistic id, from the recorder, and the sensors and window they were fetched for. */
    @state() private periods = new Map<string, Period[]>();
    @state() private narrow = false;
    /** Whether the line's title fits whole beside the rest. */
    @state() private titleFits = true;
    /** Whether the compact chart's legend fits between its scale and its window. */
    @state() private legendFits = true;
    /** Whether some chart is too low for a message with its icon above the text. */
    @state() private lowCharts = false;
    private periodsFor = "";
    private fetchedFor = "";
    private fetchedAt = 0;
    private fetching = false;
    private timer?: number;
    private frame?: number;
    /** The number formats by language and decimals, and the time format, as a redraw writes dozens of both. */
    private readonly formats = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat>();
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
        const lang = browserLanguage();
        const removed = REMOVED_OPTIONS.filter((option) => config && option in config);
        if (removed.length) throw new Error(translate(lang, "common.removed_options").replace("{options}", removed.join(", ")));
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
            !number(config.hours_to_show) ||
            !number(config.rows) ||
            !number(config.height) ||
            (config.layout !== undefined && !LAYOUTS.includes(config.layout)) ||
            (config.compact_chart !== undefined && !["phases", "total"].includes(config.compact_chart))
        ) {
            throw new Error(translate(lang, "common.invalid_configuration"));
        }
        if (config.icon_color != null && typeof config.icon_color !== "boolean")
            throw new Error(translate(lang, "common.invalid_icon_color"));
        this.config = { ...config, phases: phases.map((phase) => ({ ...phase })) };
        // YAML reads a title such as 2026 as a number.
        if (config.title != null) this.config.title = String(config.title);
    }

    private get layoutName(): Layout {
        return this.config?.layout ?? "full";
    }

    /** The rows the layout tab sets in a sections view, or `rows` in YAML elsewhere. */
    private get givenRows(): number | undefined {
        const rows = this.config?.grid_options?.rows;
        if (this.layout === "grid" && typeof rows === "number") return rows;
        return this.config?.rows;
    }

    private get rows(): number {
        return rowsOf(this.layoutName, this.config?.phases ?? [], this.givenRows, this.hasTotal, this.hasHeader);
    }

    /** A `height` in pixels, raised to what the content needs, while the layout tab's rows don't hold the card. The line has none. */
    private get pixels(): number | undefined {
        const height = this.config?.height;
        if (height === undefined || this.layoutName === "line") return undefined;
        if (this.layout === "grid" && typeof this.config?.grid_options?.rows === "number") return undefined;
        return Math.max(height, leastHeight(this.layoutName, this.config?.phases ?? [], this.hasTotal, this.hasHeader));
    }

    /** The card's height in pixels: a `height`, or its rows. */
    private get heightPx(): number {
        return this.pixels ?? heightOf(this.rows);
    }

    /** The card's height in 50 px units, as Home Assistant counts it, a pixel less so its own rounding takes no row more. */
    public getCardSize(): number {
        return (this.heightPx - 1) / 50;
    }

    public getGridOptions(): Record<string, unknown> {
        // At 12 columns the card is at least a section's 320 px, the narrowest at which the voltage labels stay on one line.
        if (this.layoutName === "line") return { columns: 12, min_columns: 12, max_columns: 12, rows: 1, min_rows: 1, max_rows: 1 };
        const { least } = rowRange(this.layoutName, this.config?.phases ?? [], this.hasTotal, this.hasHeader);
        // The rows the card is drawn at, so a `rows` in YAML holds in a sections view whose layout tab sets none. A `height`
        // in pixels takes the whole rows it rounds up to.
        const rows = this.pixels === undefined ? this.rows : rowsFor(this.pixels);
        return { columns: 12, min_columns: 12, max_columns: 12, rows, min_rows: least };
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

    private get maxKw(): number {
        return maxPower(this.config?.phases.length ?? 1, this.fuse, this.nominal);
    }

    /** The total power's sensor: the configured one, or with one phase that phase's power. */
    private get totalPower(): string | undefined {
        return this.config ? totalPowerOf(this.config) : undefined;
    }

    /** Whether there is a total power to show. Without one the card leaves the total out and charts the phases' currents. */
    private get hasTotal(): boolean {
        return hasTotal(this.config?.phases ?? [], this.config?.power);
    }

    /** The title, the card's own when the option is left out. A title of only spaces is none. */
    private get shownTitle(): string {
        return (this.config?.title ?? this.text("common.title")).trim();
    }

    /** Whether there is anything for the header row: the total, a title or an icon. */
    private get hasHeader(): boolean {
        return this.hasTotal || this.shownTitle !== "" || (this.config !== undefined && iconOf(this.config) !== "");
    }

    /** Whether the compact chart stacks the phases' power, as `stackedOf` has it. */
    private get stacked(): boolean {
        return this.config ? stackedOf(this.config) : false;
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

    /** The sensors whose statistics the layout shows, comma-separated. */
    private get statisticIds(): string {
        return this.config ? statisticIdsOf(this.config, this.layoutName).join(",") : "";
    }

    /** What the statistics are fetched for: the sensors and the window. */
    private get fetchKey(): string {
        return `${this.statisticIds}|${this.hours}`;
    }

    /**
     * A sensor's periods, only while they were fetched for the sensors and window set now, so a change never draws old ones.
     * A sensor that is gone has none, though the recorder still has its history.
     */
    private series(id: string | undefined): Period[] {
        return (id && this.hass?.states[id] && this.periodsFor === this.fetchKey && this.periods.get(id)) || [];
    }

    protected willUpdate(): void {
        if (!this.hass || !this.config) return;
        if (this.fetchKey !== this.fetchedFor && !this.fetching) void this.fetchPeriods(this.fetchKey, this.statisticIds);
    }

    /** The recorder's mean, lowest and highest value of each sensor shown over the window. */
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
            // The periods drawn stay when they are the ones asked for, and otherwise the charts say there is nothing.
            if (this.periodsFor !== key) {
                this.periodsFor = key;
                this.periods = new Map();
            }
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
        this.frame = requestAnimationFrame(() => this.measure());
    }

    /**
     * The card's width decides its padding, in the line whether the title fits whole, and in the compact chart whether the
     * legend fits beside the window, where the phases' chips name the colours anyway. The title and the legend are hidden
     * rather than taken out, so each keeps its width while measured and the card doesn't switch back and forth. The lowest
     * chart's height decides how a message is laid out in them all.
     */
    private measure(): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        if (!card || !card.offsetWidth) return;
        const narrow = card.offsetWidth < NARROW_PX;
        if (narrow !== this.narrow) this.narrow = narrow;
        const title = card.querySelector<HTMLElement>(".line-title");
        const fits = !title || title.scrollWidth <= title.clientWidth;
        if (fits !== this.titleFits) this.titleFits = fits;
        const low = [...card.querySelectorAll(".plot")].some((plot) => plot.clientHeight < MESSAGE_PX);
        if (low !== this.lowCharts) this.lowCharts = low;
        const legend = card.querySelector<HTMLElement>(".key-legend");
        if (legend) {
            const plot = legend.closest<HTMLElement>(".plot")!;
            const scale = plot.querySelector<HTMLElement>(".scale")!;
            const windowPlate = plot.querySelector<HTMLElement>(".window")!;
            const room = plot.clientWidth - scale.offsetLeft - scale.offsetWidth - 2 * PLATE_GAP - 3;
            const legendFits = windowPlate.offsetWidth + PLATE_GAP + legend.offsetWidth <= room;
            if (legendFits !== this.legendFits) this.legendFits = legendFits;
        }
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.config || !this.hass) return nothing;
        const style = `height: ${this.heightPx}px`;
        const narrow = this.narrow ? "narrow" : "";
        const trouble = this.trouble();
        if (trouble) {
            if (this.layoutName === "line")
                return html`<ha-card class="line"><div class="look-line look-line-inset">${trouble}</div></ha-card>`;
            return html`<ha-card class=${narrow} style=${style}>${this.header(false)} ${trouble}</ha-card>`;
        }
        if (this.layoutName === "line") return this.line();
        const now = Date.now();
        const start = now - this.hours * 3_600_000;
        const phases = this.config.phases;
        if (this.layoutName === "compact") {
            return html`<ha-card class="compact ${narrow}" style=${style}>
                ${this.header()}
                ${this.hasTotal ? html`${this.totalBar(false)} ${this.totalChart(start, now)}` : this.currentChart(start, now)}
                <div class="chips">${phases.map((phase, index) => this.chip(phase, index))}</div>
                ${this.popup()}
            </ha-card>`;
        }
        return html`<ha-card class="full ${narrow}" style=${style}>
            ${this.header()} ${this.hasTotal ? this.totalBar(true) : nothing}
            ${phases.map((phase, index) => this.phase(phase, index, index === phases.length - 1, start, now))} ${this.popup()}
        </ha-card>`;
    }

    /** The sensors whose readings the layout shows, the voltages in the full layout only, and the phases' power where it is drawn or added up. */
    private get shown(): string[] {
        const { phases, power } = this.config!;
        const full = this.layoutName === "full";
        const powers = full || (this.layoutName === "compact" && this.stacked) || (!power && this.hasTotal);
        const ids = phases.flatMap((p) => [p.current, full ? p.voltage : undefined, powers ? p.power : undefined]);
        return [...new Set([...ids, power].filter((id): id is string => Boolean(id)))];
    }

    /** Those of the sensors Home Assistant doesn't have. */
    private missing(ids: Array<string | undefined>): string[] {
        return ids.filter((id): id is string => Boolean(id) && !this.hass!.states[id!]);
    }

    /** What keeps the card from showing anything: no sensor chosen yet, or none of the chosen ones there. */
    private trouble(): TemplateResult | undefined {
        const beside = this.layoutName === "line";
        const shown = this.shown;
        if (!shown.length) return problem("setup", this.text("common.choose_sensor"), { beside });
        const missing = this.missing(shown);
        return missing.length === shown.length ? problem("missing", this.missingText(missing), { ids: missing, beside }) : undefined;
    }

    private missingText(ids: string[]): string {
        return ids.length === 1
            ? this.text("common.missing_one")
            : this.format("common.missing_other", { count: this.number(ids.length, 0) });
    }

    /** What a chart without periods says: its sensors not chosen or not there, or nothing in the recorder. Otherwise nothing. */
    private chartMessage(ids: Array<string | undefined>, periods: unknown[]): TemplateResult | undefined {
        if (periods.length) return undefined;
        const beside = this.lowCharts;
        if (!ids.some(Boolean)) return problem("setup", this.text("common.choose_sensor"), { beside });
        const missing = this.missing(ids);
        if (missing.length) return problem("missing", this.missingText(missing), { ids: missing, beside });
        // Until the recorder has answered, there is nothing to say yet.
        if (this.periodsFor !== this.fetchKey) return undefined;
        return nothingToShow("mdi:chart-line", this.text("common.no_data"), { middle: true, beside });
    }

    /** An info button with the IDs of those of the sensors that are missing, or nothing. */
    private missingInfo(ids: Array<string | undefined>): TemplateResult | typeof nothing {
        const missing = this.missing(ids);
        return missing.length ? idsInfo(missing) : nothing;
    }

    private popup(): TemplateResult {
        return html`<div class="marker" hidden></div>
            <div class="look-tip" role="tooltip" hidden></div>`;
    }

    /** The sensors the total comes from. */
    private get totalSensors(): Array<string | undefined> {
        return this.totalPower ? [this.totalPower] : this.config!.phases.map((phase) => phase.power);
    }

    /** The total power now: the total sensor's, or with none the phases' power added up when every phase has one. */
    private total(): number | null {
        const states = this.hass!.states;
        const phases = this.config!.phases;
        if (this.totalPower) return reading(states[this.totalPower], "power");
        if (!phases.every((p) => p.power)) return null;
        return phases.reduce<number | null>((sum, p) => {
            const value = reading(states[p.power!], "power");
            return sum === null || value === null ? null : sum + value;
        }, 0);
    }

    /** How loaded the meter is: the total against what the fuse allows, or without a total the most loaded phase. */
    private overallLevel(): Level | "" {
        if (this.hasTotal) {
            const total = this.total();
            return total === null ? "" : level(total, this.maxKw);
        }
        const currents = this.config!.phases.map((phase) => (phase.current ? reading(this.hass!.states[phase.current], "current") : null));
        const known = currents.filter((current): current is number => current !== null);
        return known.length ? level(Math.max(...known), this.fuse) : "";
    }

    /** The card's icon, in the colour of how loaded the meter is unless the user has turned that off, or nothing for an emptied icon. */
    private disc(): TemplateResult | typeof nothing {
        const icon = iconOf(this.config!);
        if (!icon) return nothing;
        const state = this.config!.icon_color === false ? "" : this.overallLevel();
        return html`<span class="look-disc" style=${state ? `--look-state: var(--em-${state})` : nothing}
            ><ha-icon icon=${icon}></ha-icon
        ></span>`;
    }

    /**
     * The title, its icon in a disc, and the total power at the right, which opens the total power's sensor. Nothing when
     * there is none of them. `readings` is off while a problem keeps the card from showing any.
     */
    private header(readings = true): TemplateResult | typeof nothing {
        const total = this.total();
        const title = this.shownTitle;
        const withTotal = readings && this.hasTotal;
        if (!title && !withTotal && !iconOf(this.config!)) return nothing;
        return html`<div class="look-header">
            ${this.disc()}
            <span class="look-title" title=${title}>${title}</span>
            ${
                withTotal
                    ? html`${this.missingInfo(this.totalSensors)}${this.opener(
                          this.totalPower,
                          this.text("common.total"),
                          html`<span class="big">${total === null ? "–" : this.number(total, 2)}<small>kW</small></span>`,
                          "total-now",
                      )}`
                    : nothing
            }
        </div>`;
    }

    /** The total's bar against the most the fuse allows, its maximum as a tick, and in the full layout its labels under it. */
    private totalBar(labels: boolean): TemplateResult {
        const total = this.total();
        const max = this.maxKw;
        const peak = this.totalPower ? peakOf(this.series(this.totalPower)) : undefined;
        const top = Math.max(peak?.max ?? 0, total ?? 0);
        return html`<div class="total">
            <div class="meter">
                <div class="clip">
                    <div class="fill ${total === null ? "" : level(total, max)}" style="width: ${this.fillSize(total, max)}"></div>
                </div>
                ${peak ? html`<div class="tick ${level(top, max)}" style="left: ${this.fillSize(top, max)}"></div>` : nothing}
            </div>
            ${
                labels
                    ? html`<div class="labels">
                          <span
                              >${
                                  peak
                                      ? html`${this.maxIcon()}${this.format("common.peak_total", {
                                            power: `${this.number(top, 1)} kW`,
                                            time: this.time(peak.max >= (total ?? 0) ? peak.start : Date.now()),
                                        })}`
                                      : nothing
                              }</span
                          >
                          <span>${this.number(max, 1)} kW</span>
                      </div>`
                    : nothing
            }
        </div>`;
    }

    private maxIcon(): TemplateResult {
        return html`<ha-icon class="max-icon" icon=${MAX_ICON}></ha-icon>`;
    }

    private phase(phase: PhaseConfig, index: number, last: boolean, start: number, now: number): TemplateResult {
        const states = this.hass!.states;
        const current = phase.current ? reading(states[phase.current], "current") : null;
        const power = phase.power ? reading(states[phase.power], "power") : null;
        const currents = this.series(phase.current);
        const top = Math.max(peakOf(currents)?.max ?? 0, current ?? 0);
        const topLevel = level(top, this.fuse);
        const powerPeak = peakOf(this.series(phase.power))?.max ?? null;
        const powerTop = powerPeak === null && power === null ? null : Math.max(powerPeak ?? 0, power ?? 0);
        const name = phase.name || `L${index + 1}`;
        const peaks = currents.length || current !== null;
        const numbers = html`<span class="name" title=${name}><span class="name-text">${name}</span></span>
            <span class="current ${current === null ? "" : level(current, this.fuse)}"
                >${current === null ? "–" : `${this.number(current, 1)} A`}</span
            >
            ${
                this.missing([phase.power]).length
                    ? html`<span class="sub gone">– ${this.missingInfo([phase.power])}</span>`
                    : phase.power
                      ? html`<span class="sub">${power === null ? "–" : this.power(power)}</span>`
                      : nothing
            }
            ${peaks ? html`<span class="sub peak ${topLevel === "ok" ? "" : topLevel}">${this.maxIcon()}${this.number(top, 1)} A</span>` : nothing}
            ${peaks && powerTop !== null ? html`<span class="sub">${this.maxIcon()}${this.power(powerTop)}</span>` : nothing}`;
        return html`<div class="phase" style="--em-phase: var(--em-phase-${index + 1})">
            ${this.opener(phase.current, name, numbers, "now")}
            <div class="vbar">
                <div class="clip">
                    <div
                        class="fill ${current === null ? "" : level(current, this.fuse)}"
                        style="height: ${this.fillSize(current, this.fuse)}"
                    ></div>
                </div>
                ${currents.length ? html`<div class="tick ${topLevel}" style="bottom: ${this.fillSize(top, this.fuse)}"></div>` : nothing}
            </div>
            ${phase.voltage ? this.voltage(phase.voltage) : nothing} ${this.chart(phase, name, currents, start, now, last)}
        </div>`;
    }

    /**
     * A part that stands for a sensor, whose details a click opens, or the part alone without a sensor that is there. The
     * clicks are taken by the whole part, so a tooltip in it takes none away. The button in it is for the keyboard, whose
     * click ends up here too.
     */
    private opener(entity: string | undefined, label: string, content: TemplateResult, part: string): TemplateResult {
        if (!entity || !this.hass!.states[entity]) return html`<div class=${part}>${content}</div>`;
        return html`<div class="${part} tap" @click=${() => this.open(entity)}>
            <button class="cover" type="button" aria-label=${label}></button>${content}
        </div>`;
    }

    private open(entityId: string): void {
        this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
    }

    /** The hours inside a chart along its bottom: the window's start, its quarters and now. */
    private axis(start: number, now: number): TemplateResult {
        const hour = (at: number) => String(new Date(at).getHours()).padStart(2, "0");
        return html`<div class="look-axis-in">
            ${[0, 1, 2, 3, 4].map((q) => html`<span class="look-plate" style="left: ${q * 25}%">${hour(start + ((now - start) * q) / 4)}</span>`)}
        </div>`;
    }

    /** The plot's handlers for its popup: the pointer over it, a tap that pins it, and leaving it. */
    private plotEvents(chart: TipChart, start: number, span: number) {
        return {
            move: (event: PointerEvent) => this.tip(event, chart, start, span),
            leave: (event: PointerEvent) => event.pointerType !== "touch" && this.hideTip(),
        };
    }

    private chart(phase: PhaseConfig, name: string, currents: Period[], start: number, now: number, last: boolean): TemplateResult {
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
        const voltages = this.series(phase.voltage);
        const chart: TipChart = {
            periods: currents,
            max: this.fuse,
            lines: (p, end) => {
                const voltage = voltages.find((v) => v.start === p.start);
                return [
                    `${name} · ${this.time(p.start)}–${this.time(end)}`,
                    this.format("common.tip_mean", { value: `${this.number(p.mean, 1)} A` }),
                    this.format("common.tip_range", { min: this.number(p.min, 1), max: `${this.number(p.max, 1)} A` }),
                    ...(voltage
                        ? [`${this.number(voltage.mean, 0)} V (${this.number(voltage.min, 0)}–${this.number(voltage.max, 0)})`]
                        : []),
                ];
            },
        };
        const on = this.plotEvents(chart, start, span);
        const message = this.chartMessage([phase.current], currents);
        if (message) return html`<div class="look-plot plot empty">${message}</div>`;
        return html`<div
            class="look-plot plot"
            @pointermove=${on.move}
            @pointerdown=${on.move}
            @pointerleave=${on.leave}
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
            <span class="look-plate scale">${this.number(this.fuse, 0)} A</span> ${last ? this.axis(start, now) : nothing}
        </div>`;
    }

    /**
     * The compact layout's chart over the window, scaled to the most the fuse allows: the phases' power stacked in their
     * colours, or the total as a line over a faint fill.
     */
    private totalChart(start: number, now: number): TemplateResult {
        const phases = this.config!.phases;
        const max = this.maxKw;
        const period = periodOf(this.hours).ms;
        const span = now - start;
        const x = (at: number) => (((at - start) / span) * 100).toFixed(2);
        const y = (value: number) => ((1 - share(value, 0, max)) * 100).toFixed(2);
        const grid = [
            ...[0.25, 0.5, 0.75].map((q) => svg`<line class="grid" x1="0" x2="100" y1=${y(max * q)} y2=${y(max * q)} />`),
            ...[1, 2, 3].map((q) => svg`<line class="grid" y1="0" y2="100" x1=${q * 25} x2=${q * 25} />`),
        ];
        const totals = this.series(this.totalPower);
        let body: unknown[];
        let chart: TipChart;
        let peak: number | undefined;
        if (this.stacked) {
            const layers = stackOf(phases.map((p) => this.series(p.power)));
            body = layers.map((layer, k) =>
                runsOf(layer, period).map(
                    (run) =>
                        svg`<path class="stack" style="--em-phase: var(--em-phase-${k + 1})" d="M${run
                            .map((p) => `${x(p.start + period / 2)},${y(p.upper)}`)
                            .join("L")}L${[...run]
                            .reverse()
                            .map((p) => `${x(p.start + period / 2)},${y(p.lower)}`)
                            .join("L")}Z" />`,
                ),
            );
            const sums: Period[] = (layers[layers.length - 1] ?? []).map((p) => ({
                start: p.start,
                mean: p.upper,
                min: p.upper,
                max: p.upper,
            }));
            peak = totals.length ? peakOf(totals)?.max : peakOf(sums)?.max;
            chart = {
                periods: sums,
                max,
                lines: (p, end) => [
                    `${this.time(p.start)}–${this.time(end)}`,
                    ...phases.map((phase, k) => {
                        const own = layers[k]?.find((q) => q.start === p.start);
                        return { text: `${phase.name || `L${k + 1}`} ${own ? this.power(own.upper - own.lower) : "–"}`, phase: k };
                    }),
                    `${this.text("common.total")} ${this.power(p.mean)}`,
                ],
            };
        } else {
            const live = this.totalPower ? reading(this.hass!.states[this.totalPower], "power") : null;
            const runs = chartRuns(totals, period, start, now, live);
            const points = (run: ChartPoint[]) => run.map((p) => `${x(p.at)},${y(p.mean)}`).join(" ");
            body = runs.map(
                (run) =>
                    svg`<polygon class="area" points="${x(run[0]!.at)},100 ${points(run)} ${x(run[run.length - 1]!.at)},100" /><polyline class="mean total" points=${points(run)} />`,
            );
            peak = peakOf(totals)?.max;
            chart = {
                periods: totals,
                max,
                lines: (p, end) => [
                    `${this.text("common.total")} · ${this.time(p.start)}–${this.time(end)}`,
                    this.format("common.tip_mean", { value: this.power(p.mean) }),
                    this.format("common.tip_range", { min: this.number(p.min, 2), max: `${this.number(p.max, 2)} kW` }),
                ],
            };
        }
        const on = this.plotEvents(chart, start, span);
        const message = this.chartMessage(this.stacked ? phases.map((phase) => phase.power) : [this.totalPower], chart.periods);
        if (message) return html`<div class="look-plot plot compact-plot empty">${message}</div>`;
        return html`<div
            class="look-plot plot compact-plot"
            @pointermove=${on.move}
            @pointerdown=${on.move}
            @pointerleave=${on.leave}
            @pointercancel=${this.hideTip}
        >
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${grid}${body}</svg>
            <span class="look-plate scale">${this.number(max, 1)} kW</span>
            <span class="tops">
                <span class="look-plate look-legend window"
                    ><span
                        >${this.format("common.window", { hours: this.number(this.hours, 0) })} ·
                        ${this.maxIcon()}${peak === undefined ? "–" : `${this.number(peak, 1)} kW`}</span
                    ></span
                >
                ${
                    this.stacked
                        ? html`<span class="look-plate look-legend key-legend ${this.legendFits ? "" : "cut"}"
                              >${phases.map(
                                  (phase, k) =>
                                      html`<span class="key" style="--em-phase: var(--em-phase-${k + 1})"
                                          >${phase.name || `L${k + 1}`}</span
                                      >`,
                              )}</span
                          >`
                        : nothing
                }
            </span>
            ${this.axis(start, now)}
        </div>`;
    }

    /** A phase in the compact layout: its name and current on a chip whose background fills against the fuse, its maximum as notches. */
    private chip(phase: PhaseConfig, index: number): TemplateResult {
        const current = phase.current ? reading(this.hass!.states[phase.current], "current") : null;
        const currents = this.series(phase.current);
        const top = Math.max(peakOf(currents)?.max ?? 0, current ?? 0);
        const content = html`<div class="clip">
                <div
                    class="fill ${current === null ? "" : level(current, this.fuse)}"
                    style="width: ${this.fillSize(current, this.fuse)}"
                ></div>
            </div>
            ${currents.length ? html`<div class="tick ${level(top, this.fuse)}" style="left: ${this.fillSize(top, this.fuse)}"></div>` : nothing}
            <div class="chip-text">
                <span class="name" title=${phase.name || `L${index + 1}`}
                    ><span class="name-text">${phase.name || `L${index + 1}`}</span></span
                >
                <span class="current">${current === null ? "–" : `${this.number(current, 1)} A`}${this.missingInfo([phase.current])}</span>
            </div>`;
        return html`<div class="chip-slot" style="--em-phase: var(--em-phase-${index + 1})">
            ${this.opener(phase.current, phase.name || `L${index + 1}`, content, "chip")}
        </div>`;
    }

    /**
     * The line: the total in a disc of its level's colour, the title while it fits whole, and the phases as bars against the
     * fuse with the window's maximum as a tick. Without a total power the title takes its place, and the disc the colour of
     * the most loaded phase.
     */
    private line(): TemplateResult {
        const total = this.total();
        const title = this.shownTitle;
        const states = this.hass!.states;
        const currents = this.config!.phases.map((phase) => (phase.current ? reading(states[phase.current], "current") : null));
        const bars = this.config!.phases.map((phase, k) => {
            const current = currents[k] ?? null;
            const history = this.series(phase.current);
            const top = Math.max(peakOf(history)?.max ?? 0, current ?? 0);
            const lvl = current === null ? "" : level(current, this.fuse);
            return html`<div class="lbar" title="${phase.name || `L${k + 1}`} ${current === null ? "–" : `${this.number(current, 1)} A`}">
                <span class="lval ${lvl === "ok" ? "" : lvl}">${current === null ? "–" : `${this.number(current, 1)} A`}</span>
                <span class="ltrack"
                    ><span class="clip"><span class="fill ${lvl}" style="width: ${this.fillSize(current, this.fuse)}"></span></span
                    >${history.length ? html`<span class="tick ${level(top, this.fuse)}" style="left: ${this.fillSize(top, this.fuse)}"></span>` : nothing}</span
                >
            </div>`;
        });
        const main = this.hasTotal
            ? html`<span class="look-line-main">${total === null ? "–" : this.number(total, 2)}<small>kW</small></span>
                  <span class="line-title ${this.titleFits ? "" : "cut"}" title=${title}>${title}</span>`
            : html`<span class="look-line-main line-name" title=${title}>${title}</span>`;
        const content = html`${this.disc()} ${main} ${this.missingInfo(this.shown)} <span class="lbars">${bars}</span>`;
        return html`<ha-card class="look-line line"
            >${this.opener(this.totalPower, this.text("common.total"), content, "line-tap")}</ha-card
        >`;
    }

    /**
     * The compact chart without a total power: each phase's current as a line in its colour against the fuse, the window's
     * highest current on its plate, and the phases' names as its legend.
     */
    private currentChart(start: number, now: number): TemplateResult {
        const phases = this.config!.phases;
        const states = this.hass!.states;
        const period = periodOf(this.hours).ms;
        const span = now - start;
        const x = (at: number) => (((at - start) / span) * 100).toFixed(2);
        const y = (value: number) => ((1 - share(value, 0, this.fuse)) * 100).toFixed(2);
        const grid = [
            ...[0.25, 0.5, 0.75].map((q) => svg`<line class="grid" x1="0" x2="100" y1=${y(this.fuse * q)} y2=${y(this.fuse * q)} />`),
            ...[1, 2, 3].map((q) => svg`<line class="grid" y1="0" y2="100" x1=${q * 25} x2=${q * 25} />`),
        ];
        const series = phases.map((phase) => this.series(phase.current));
        const body = phases.map((phase, k) => {
            const live = phase.current ? reading(states[phase.current], "current") : null;
            return chartRuns(series[k]!, period, start, now, live).map(
                (run) =>
                    svg`<polyline class="mean" style="--em-phase: var(--em-phase-${k + 1})" points=${run.map((p) => `${x(p.at)},${y(p.mean)}`).join(" ")} />`,
            );
        });
        const peaks = series.map((periods) => peakOf(periods)?.max).filter((peak): peak is number => peak !== undefined);
        const peak = peaks.length ? Math.max(...peaks) : undefined;
        // The popup's dot marks the most loaded phase of the period.
        const starts = [...new Set(series.flatMap((periods) => periods.map((p) => p.start)))].sort((a, b) => a - b);
        const highest: Period[] = starts.map((start) => {
            const mean = Math.max(...series.map((periods) => periods.find((q) => q.start === start)?.mean ?? 0));
            return { start, mean, min: mean, max: mean };
        });
        const chart: TipChart = {
            periods: highest,
            max: this.fuse,
            lines: (p, end) => [
                `${this.time(p.start)}–${this.time(end)}`,
                ...phases.map((phase, k) => {
                    const own = series[k]?.find((q) => q.start === p.start);
                    return { text: `${phase.name || `L${k + 1}`} ${own ? `${this.number(own.mean, 1)} A` : "–"}`, phase: k };
                }),
            ],
        };
        const on = this.plotEvents(chart, start, span);
        const message = this.chartMessage(
            phases.map((phase) => phase.current),
            chart.periods,
        );
        if (message) return html`<div class="look-plot plot compact-plot empty">${message}</div>`;
        return html`<div
            class="look-plot plot compact-plot"
            @pointermove=${on.move}
            @pointerdown=${on.move}
            @pointerleave=${on.leave}
            @pointercancel=${this.hideTip}
        >
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${grid}${body}</svg>
            <span class="look-plate scale">${this.number(this.fuse, 0)} A</span>
            <span class="tops">
                <span class="look-plate look-legend window"
                    ><span
                        >${this.format("common.window", { hours: this.number(this.hours, 0) })} ·
                        ${this.maxIcon()}${peak === undefined ? "–" : `${this.number(peak, 1)} A`}</span
                    ></span
                >
                <span class="look-plate look-legend key-legend ${this.legendFits ? "" : "cut"}"
                    >${phases.map(
                        (phase, k) =>
                            html`<span class="key" style="--em-phase: var(--em-phase-${k + 1})">${phase.name || `L${k + 1}`}</span>`,
                    )}</span
                >
            </span>
            ${this.axis(start, now)}
        </div>`;
    }

    private voltage(entity: string): TemplateResult {
        const missing = this.missing([entity]);
        const now = reading(this.hass!.states[entity], "voltage");
        const range = rangeOf(this.series(entity), now);
        const low = this.nominal * (1 - VOLTAGE_SCALE);
        const high = this.nominal * (1 + VOLTAGE_SCALE);
        const at = (volts: number) => share(volts, low, high) * 100;
        const voltLevel: Level | "" = now === null ? "" : voltageLevel(now, this.nominal);
        const said =
            now === null ? this.text("common.no_reading") : this.format("common.voltage_now", { voltage: `${this.number(now, 0)} V` });
        return html`<div class="volts">
            <div class="vlabels">
                ${
                    missing.length
                        ? html`<span class="gone">${this.missingText(missing)}${idsInfo(missing)}</span>`
                        : html`<span class=${voltLevel === "ok" ? "" : voltLevel}>${said}</span>`
                }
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
            </div>
            <div class="vband">
                <div class="mark limit" style="left: ${at(this.nominal * (1 - VOLTAGE_TOLERANCE))}%"></div>
                <div class="mark" style="left: ${at(this.nominal)}%"></div>
                <div class="mark limit" style="left: ${at(this.nominal * (1 + VOLTAGE_TOLERANCE))}%"></div>
                ${range ? html`<div class="range" style="left: ${at(range.min)}%; width: ${at(range.max) - at(range.min)}%"></div>` : nothing}
                ${now === null ? nothing : html`<div class="dot" style="left: ${at(now)}%"></div>`}
            </div>
        </div>`;
    }

    /**
     * The popup over a chart: the period nearest the pointer, and a line down the chart at that period with a dot at its
     * value. Drawn by hand, not with the redraw of the card, as it follows every movement of the pointer.
     */
    private tip(event: PointerEvent, chart: TipChart, start: number, span: number): void {
        const card = this.renderRoot.querySelector<HTMLElement>("ha-card");
        const tip = card?.querySelector<HTMLElement>(":scope > .look-tip");
        const marker = card?.querySelector<HTMLElement>(":scope > .marker");
        const plot = event.currentTarget as HTMLElement;
        if (!card || !tip || !marker || !chart.periods.length) return;
        const period = periodOf(this.hours).ms;
        const box = plot.getBoundingClientRect();
        const left = box.left + plot.clientLeft;
        const width = plot.clientWidth || box.width;
        const top = box.top + plot.clientTop;
        const height = plot.clientHeight || box.height;
        const at = start + ((event.clientX - left) / width) * span;
        let nearest = chart.periods[0]!;
        for (const p of chart.periods) if (Math.abs(p.start + period / 2 - at) < Math.abs(nearest.start + period / 2 - at)) nearest = p;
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
        tip.replaceChildren(
            ...chart.lines(nearest, nearest.start + period).map((line) => {
                const row = document.createElement("div");
                if (typeof line === "string") {
                    row.textContent = line;
                    return row;
                }
                const dot = document.createElement("span");
                dot.className = "tip-dot";
                dot.style.setProperty("--em-phase", `var(--em-phase-${line.phase + 1})`);
                row.append(dot, line.text);
                return row;
            }),
        );
        tip.hidden = false;
        const above = box.top - originTop - TIP_GAP - tip.offsetHeight;
        if (above >= TIP_EDGE) {
            const half = tip.offsetWidth / 2;
            tip.style.left = `${Math.min(card.clientWidth - half - TIP_EDGE, Math.max(half + TIP_EDGE, x)) - half}px`;
            tip.style.top = `${above}px`;
            return;
        }
        // Without room above the chart inside the card, as over the compact chart, the popup goes beside the line, on the
        // side with more room, so it never reaches out of the card for the card above to cover.
        const right = x + TIP_GAP + tip.offsetWidth <= card.clientWidth - TIP_EDGE || x < card.clientWidth / 2;
        tip.style.left = `${right ? x + TIP_GAP : x - TIP_GAP - tip.offsetWidth}px`;
        const middle = top - originTop + (height - tip.offsetHeight) / 2;
        tip.style.top = `${Math.min(card.clientHeight - tip.offsetHeight - TIP_EDGE, Math.max(TIP_EDGE, middle))}px`;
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
        for (const part of this.renderRoot.querySelectorAll<HTMLElement>("ha-card > .look-tip, ha-card > .marker")) part.hidden = true;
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
        const key = `${this.language} ${digits}`;
        let format = this.formats.get(key) as Intl.NumberFormat | undefined;
        if (!format) {
            format = new Intl.NumberFormat(this.language, { minimumFractionDigits: digits, maximumFractionDigits: digits });
            this.formats.set(key, format);
        }
        return format.format(value);
    }

    /** Power in watts below a kilowatt, in kilowatts from one up. */
    private power(kw: number): string {
        return kw < 1 ? `${this.number(kw * 1000, 0)} W` : `${this.number(kw, 2)} kW`;
    }

    private time(at: number): string {
        const key = `${this.language} time`;
        let format = this.formats.get(key) as Intl.DateTimeFormat | undefined;
        if (!format) {
            format = new Intl.DateTimeFormat(this.language, { hour: "2-digit", minute: "2-digit" });
            this.formats.set(key, format);
        }
        return format.format(at);
    }

    static get styles(): CSSResultGroup {
        return [
            lookHeader,
            lookPlot,
            lookTip,
            lookLine,
            lookMessage,
            css`
                :host {
                    display: block;
                    --em-phase-1: #f39c12;
                    --em-phase-2: #3d8bfd;
                    --em-phase-3: #a66bff;
                    --em-track: color-mix(in srgb, var(--secondary-text-color) 14%, transparent);
                    --em-plot-grid: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    --em-border: color-mix(in srgb, var(--secondary-text-color) 22%, transparent);
                    --em-radius: 4px;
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
                    padding: 16px;
                    box-sizing: border-box;
                    transition: none;
                }
                ha-card.narrow {
                    padding: 12px;
                }
                small {
                    margin-left: 2px;
                    font-size: 12px;
                    line-height: 1;
                    font-weight: 400;
                    color: var(--secondary-text-color);
                }
                .tap {
                    position: relative;
                    isolation: isolate;
                    cursor: pointer;
                    border-radius: 8px;
                }
                /* The keyboard's button under a part that opens its sensor, so the part's tooltips and info button get the mouse. */
                .cover {
                    position: absolute;
                    z-index: -1;
                    inset: 0;
                    padding: 0;
                    border: 0;
                    border-radius: inherit;
                    background: none;
                    cursor: inherit;
                }
                .cover:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }
                @media (hover: hover) {
                    .tap:hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    }
                }
                /* The total at the header's right, the card's main reading. */
                .total-now {
                    flex: none;
                    margin-inline-end: -6px;
                    padding: 0 6px;
                }
                .big {
                    display: block;
                    font-size: 24px;
                    line-height: 30px;
                    font-weight: 500;
                    white-space: nowrap;
                    font-variant-numeric: tabular-nums;
                }
                /* The arrow spans 3 to 21 of the icon's 24 from top to bottom, so at 0.96 em it is as tall as the digits, 0.72 em,
                   and sunk by its 3 to stand on the baseline. Its bar spans 4 to 20 across, so the icon is pulled out by that air
                   to start where the text does, with no more room after it. Hidden overflow puts its baseline at its bottom
                   edge, whatever icon is inside. Home Assistant's SVG sits in a line box inside the icon, whose strut would
                   push it down without the zero line height. */
                .max-icon {
                    --mdc-icon-size: 0.96em;
                    line-height: 0;
                    display: inline-block;
                    overflow: hidden;
                    width: 0.96em;
                    height: 0.96em;
                    vertical-align: -0.12em;
                    margin-inline: -0.16em calc(2px - 0.16em);
                }

                /* A bar or meter: its track's shape cuts the fill, a fill is never shorter than the rounding, and the tick of
                   its maximum stays outside the clip. */
                .meter {
                    position: relative;
                    height: 8px;
                    border-radius: var(--em-radius);
                    background: var(--em-track);
                }
                .meter,
                .vbar,
                .chip {
                    box-shadow: inset 0 0 0 1px var(--em-border);
                }
                .clip {
                    position: absolute;
                    inset: 0;
                    overflow: hidden;
                    border-radius: var(--em-radius);
                }
                .fill {
                    position: absolute;
                    transition:
                        width var(--em-slide) ease-out,
                        height var(--em-slide) ease-out,
                        background-color var(--em-slide) ease-out;
                }
                .meter .fill,
                .chip .fill {
                    inset: 0 auto 0 0;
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
                .tick {
                    position: absolute;
                    border-radius: 1px;
                    background: var(--primary-text-color);
                    opacity: 0.75;
                    transition:
                        left var(--em-slide) ease-out,
                        bottom var(--em-slide) ease-out,
                        background-color var(--em-slide) ease-out;
                }
                /* A maximum's tick takes its level's colour from 60 %, as its number does. */
                .tick.warn {
                    background: var(--em-warn);
                    opacity: 1;
                }
                .tick.alert {
                    background: var(--em-alert);
                    opacity: 1;
                }
                .meter .tick {
                    top: -3px;
                    bottom: -3px;
                    width: 2px;
                    margin-left: -1px;
                }
                @media (prefers-reduced-motion: reduce) {
                    .fill,
                    .tick {
                        transition: none;
                    }
                }
                .labels,
                .vlabels {
                    display: flex;
                    justify-content: space-between;
                    gap: 8px;
                    font-size: 11px;
                    line-height: 15px;
                    color: var(--secondary-text-color);
                    font-variant-numeric: tabular-nums;
                    white-space: nowrap;
                }
                .labels {
                    margin-top: 3px;
                }
                .warn {
                    color: var(--em-warn);
                }
                .alert {
                    color: var(--em-alert);
                }

                /* A phase: its numbers at the left, ending level with its chart's bottom, its bar beside the chart, and its
                   voltage over the chart. The phases are equally tall, and what their numbers and voltages leave goes to the charts. */
                .phase {
                    flex: 1 0 0;
                    display: grid;
                    grid-template-columns: 70px 20px minmax(0, 1fr);
                    grid-template-rows: auto minmax(${CHART_LEAST}px, 1fr);
                    column-gap: 10px;
                    padding-top: 8px;
                    border-top: 1px solid var(--divider-color);
                }
                .narrow .phase {
                    grid-template-columns: 64px 18px minmax(0, 1fr);
                    column-gap: 8px;
                }
                .now {
                    grid-area: 1 / 1 / 3 / 2;
                    align-self: end;
                    display: flex;
                    flex-direction: column;
                    min-width: 0;
                    margin: -4px;
                    padding: 4px;
                }
                /* The last line ends at its baseline, so the numbers' bottom is the digits' bottom. */
                .now > :last-child {
                    text-box: trim-end text alphabetic;
                }
                /* A name's text in its own box beside its dot, so a long one is cut with an ellipsis. */
                .name-text {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .now .name {
                    min-width: 0;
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
                    /* Its first digit has 1 px of air before it at 20 px, so it is pulled out to start where the dot does. */
                    margin-inline-start: -0.05em;
                    font-size: 20px;
                    font-weight: 500;
                    line-height: 25px;
                    white-space: nowrap;
                    font-variant-numeric: tabular-nums;
                }
                .now .sub {
                    font-size: 12px;
                    line-height: 16px;
                    color: var(--secondary-text-color);
                    white-space: nowrap;
                    font-variant-numeric: tabular-nums;
                }
                .now .sub.peak {
                    margin-top: 6px;
                }
                /* The button is taller than the line, which keeps its height. */
                .gone {
                    display: flex;
                    align-items: center;
                    gap: 4px;
                    height: 15px;
                }
                .now .gone {
                    height: 16px;
                }
                .now .sub.warn {
                    color: var(--em-warn);
                }
                .now .sub.alert {
                    color: var(--em-alert);
                }
                .vbar {
                    grid-area: 2 / 2;
                    position: relative;
                    border-radius: var(--em-radius);
                    background: var(--em-track);
                }
                .vbar .fill {
                    inset: auto 0 0 0;
                }
                .vbar .tick {
                    left: -3px;
                    right: -3px;
                    height: 2px;
                    margin-bottom: -1px;
                }
                .volts {
                    grid-area: 1 / 3;
                    margin-bottom: 6px;
                }
                .vlabels {
                    margin-bottom: 4px;
                }
                .vband {
                    position: relative;
                    height: 8px;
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

                /* A chart. */
                .plot {
                    grid-area: 2 / 3;
                    min-height: ${CHART_LEAST}px;
                    cursor: crosshair;
                    touch-action: pan-y;
                }
                .plot.empty {
                    cursor: default;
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
                    top: 3px;
                    left: 3px;
                }
                .tops {
                    position: absolute;
                    top: 3px;
                    right: 3px;
                    display: flex;
                    gap: 6px;
                }
                .tops .look-plate {
                    position: static;
                }
                /* Out of the row but still measured, so the window moves to the corner. */
                .tops .key-legend.cut {
                    position: absolute;
                    visibility: hidden;
                }
                .key::before {
                    content: "";
                    display: inline-block;
                    width: 8px;
                    height: 8px;
                    margin-inline-end: 4px;
                    border-radius: 2px;
                    background: var(--em-phase);
                }
                .compact-plot {
                    flex: 1 1 0;
                }
                .plot path.stack {
                    fill: var(--em-phase);
                    fill-opacity: 0.55;
                    stroke: var(--em-phase);
                    stroke-width: 1;
                    vector-effect: non-scaling-stroke;
                }
                .plot polygon.area {
                    fill: var(--primary-text-color);
                    opacity: 0.12;
                }
                .plot polyline.mean.total {
                    stroke: var(--primary-text-color);
                    stroke-opacity: 0.8;
                }
                /* The hovered period's line down the chart and the dot at its value. */
                .marker {
                    position: absolute;
                    z-index: 1;
                    width: 0;
                    pointer-events: none;
                }
                .marker[hidden] {
                    display: none;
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

                /* The compact layout's chips. */
                .chips {
                    flex: none;
                    display: flex;
                    gap: 6px;
                }
                .chip-slot {
                    flex: 1 1 0;
                    min-width: 0;
                }
                .chip {
                    position: relative;
                    height: 26px;
                    border-radius: var(--em-radius);
                    background: var(--em-track);
                }
                @media (hover: hover) {
                    .chip.tap:hover {
                        background: var(--em-track);
                        box-shadow: inset 0 0 0 1px var(--secondary-text-color);
                    }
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
                    z-index: 1;
                    top: -2px;
                    bottom: -2px;
                    width: 2px;
                    margin-left: -1px;
                    border-radius: 0;
                    background: linear-gradient(currentColor 0 6px, transparent 6px calc(100% - 6px), currentColor calc(100% - 6px));
                    color: var(--primary-text-color);
                }
                .chip .tick.warn {
                    color: var(--em-warn);
                }
                .chip .tick.alert {
                    color: var(--em-alert);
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
                }
                .chip-text .name::before {
                    content: "";
                    flex: none;
                    width: 7px;
                    height: 7px;
                    border-radius: 50%;
                    background: var(--em-phase);
                }
                /* In the text's own colour, as the fill already shows the level and a coloured number on it reads poorly in a
                   light theme. */
                .chip-text .current {
                    font-weight: 500;
                    font-variant-numeric: tabular-nums;
                }

                /* The line. The whole of it opens the total power's sensor. */
                ha-card.line {
                    padding: 0;
                }
                .line-tap {
                    flex: 1 1 auto;
                    min-width: 0;
                    align-self: stretch;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 0 12px;
                    border-radius: inherit;
                }
                .line .look-line-main {
                    flex: none;
                    font-weight: 500;
                    font-variant-numeric: tabular-nums;
                }
                .line .look-line-main small {
                    font-size: 13px;
                }
                .line-title {
                    flex: 1 1 auto;
                    min-width: 0;
                    overflow: hidden;
                    white-space: nowrap;
                    font-size: 13px;
                    color: var(--secondary-text-color);
                }
                /* Whole or not at all: hidden rather than taken out, so it keeps its width while measured. */
                .line-title.cut {
                    visibility: hidden;
                }
                .lbars {
                    flex: none;
                    margin-inline-start: auto;
                    display: flex;
                    flex-direction: column;
                    width: 132px;
                }
                .lbar {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    height: 11px;
                }
                .lval {
                    flex: none;
                    width: 40px;
                    text-align: end;
                    font-size: 11px;
                    line-height: 11px;
                    white-space: nowrap;
                    font-variant-numeric: tabular-nums;
                }
                .ltrack {
                    position: relative;
                    flex: 1 1 auto;
                    height: 5px;
                    border-radius: 3px;
                    background: var(--em-track);
                }
                .ltrack .clip {
                    border-radius: 3px;
                }
                .ltrack .fill {
                    inset: 0 auto 0 0;
                    border-radius: 3px;
                }
                .ltrack .tick {
                    top: -2px;
                    bottom: -2px;
                    width: 2px;
                    margin-left: -1px;
                }
                .line-name {
                    min-width: 0;
                    overflow: hidden;
                    text-overflow: ellipsis;
                    white-space: nowrap;
                }
                .tip-dot {
                    display: inline-block;
                    width: 8px;
                    height: 8px;
                    margin-inline-end: 5px;
                    border-radius: 50%;
                    background: var(--em-phase);
                }
            `,
        ];
    }
}

declare global {
    interface HTMLElementTagNameMap {
        "electricity-meter-card": ElectricityMeterCard;
    }
}
