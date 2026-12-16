/**
 * The card's visual editor: its layout, title and icon, then the phases, each opening its sensors under it, then where the
 * total comes from, the fuse and the voltage, and what the layout's charts show. A setting the chosen
 * layout has no use for is hidden and stays in the configuration. The card's rows where there is no layout tab are set in
 * YAML only.
 */
import { LitElement, css, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import { dropdown, editorList, editorListStyle, editorTools, helperOf, layoutField, Typing, typedOnly } from "./editor-parts";
import type { ItemRow, Text } from "./editor-parts";
import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { DEFAULT_FUSE, DEFAULT_HOURS, DEFAULT_ICON, DEFAULT_NOMINAL_VOLTAGE, iconOf } from "./meter";
import { LAYOUTS } from "./size";
import type { Layout } from "./size";
import type { ElectricityMeterCardConfig, PhaseConfig } from "./types";

interface SchemaEntry {
    name: string;
}

const MAX_PHASES = 3;

const sensor = (device_class: string) => ({ entity: { filter: { domain: "sensor", device_class } } });

/** The layout, the title and the icon, whose colour is offered only while there is an icon. */
export function topSchema(config: ElectricityMeterCardConfig, text: Text): unknown[] {
    return [
        layoutField(LAYOUTS, text),
        { name: "title", selector: { text: {} } },
        { name: "icon", selector: { icon: {} } },
        ...(iconOf(config) ? [{ name: "icon_color", selector: { boolean: {} } }] : []),
    ];
}

/** A phase's sensors and name. Its voltage is shown in the full layout only. */
function phaseSchema(layout: Layout): unknown[] {
    return [
        { name: "current", required: true, selector: sensor("current") },
        ...(layout === "full" ? [{ name: "voltage", selector: sensor("voltage") }] : []),
        { name: "power", selector: sensor("power") },
        { name: "name", selector: { text: {} } },
    ];
}

/** The total, the fuse and the voltage, then what the layout's charts show. */
function restSchema(layout: Layout, text: Text): unknown[] {
    const box = (unit: string, max: number) => ({ number: { min: 1, max, mode: "box", unit_of_measurement: unit } });
    return [
        { name: "total_power", selector: sensor("power") },
        { name: "fuse", selector: box("A", 1000) },
        ...(layout === "full" ? [{ name: "nominal_voltage", selector: box("V", 1000) }] : []),
        { name: "hours_to_show", selector: box("h", 168) },
        ...(layout === "full" ? [{ name: "show_range", selector: { boolean: {} } }] : []),
        ...(layout === "compact" ? [dropdown("compact_chart", ["phases", "total"], text)] : []),
    ];
}

const DEFAULTS: Record<string, unknown> = {
    layout: "full",
    icon: DEFAULT_ICON,
    icon_color: true,
    fuse: DEFAULT_FUSE,
    nominal_voltage: DEFAULT_NOMINAL_VOLTAGE,
    hours_to_show: DEFAULT_HOURS,
    show_range: true,
    compact_chart: "phases",
};

const empty = (value: unknown) => value === undefined || value === null || String(value) === "";

/** The configuration as the forms' data, with the defaults in force shown. The total power is `total_power` there. */
export function formData(config: ElectricityMeterCardConfig): Record<string, unknown> {
    const { power, ...rest } = config;
    return { ...DEFAULTS, ...rest, total_power: power };
}

/** The forms' data as the configuration, with the defaults and empty fields left out, so it stays as short as one written by hand. */
export function configOf(data: Record<string, unknown>, phases: PhaseConfig[]): ElectricityMeterCardConfig {
    const { total_power: power, ...rest } = data;
    // The forms show the defaults, so an icon that is gone was cleared, which is no icon.
    const config: Record<string, unknown> = { ...rest, icon: rest.icon ?? "", power, phases };
    for (const [key, value] of Object.entries(DEFAULTS)) if (config[key] === value) delete config[key];
    for (const key of ["power", "fuse", "nominal_voltage", "hours_to_show"]) if (empty(config[key])) delete config[key];
    // A cleared title is unset, which brings the default back. A space is kept, as it is the way to have none.
    if (config.title == null) delete config.title;
    return config as unknown as ElectricityMeterCardConfig;
}

/** A phase with its empty fields left out, its current kept even while empty so a new phase keeps its place. */
export function tidyPhase(phase: PhaseConfig): PhaseConfig {
    const kept = Object.fromEntries(Object.entries(phase).filter(([, value]) => !empty(value)));
    return { current: "", ...kept } as PhaseConfig;
}

@customElement("electricity-meter-card-editor")
export class ElectricityMeterCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: ElectricityMeterCardConfig = { type: "custom:electricity-meter-card", phases: [] };
    /** The phase whose sensors are open, one at a time. */
    @state() private open?: number;
    private typing = new Typing(this, () => this.send());

    public setConfig(config: ElectricityMeterCardConfig): void {
        this.config = { ...config, phases: [...(config.phases ?? [])] };
    }

    private get layoutName(): Layout {
        return this.config.layout ?? "full";
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) return nothing;
        const text = (key: string) => this.text(key);
        const form = (schema: unknown[]) =>
            html`<ha-form
                .hass=${this.hass}
                .data=${formData(this.config)}
                .schema=${schema}
                .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry: SchemaEntry) => helperOf(text, entry.name, text("common.title"))}
                @value-changed=${this.valueChanged}
            ></ha-form>`;
        return html`${form(topSchema(this.config, text))} ${this.phaseList()} ${form(restSchema(this.layoutName, text))}`;
    }

    /** The phases, each a row that opens its sensors under it. A fourth can't be added. */
    private phaseList(): TemplateResult {
        const phases = this.config.phases ?? [];
        const row = (phase: PhaseConfig, index: number): ItemRow => {
            const open = this.open === index;
            return {
                icon: "mdi:sine-wave",
                title: phase.name || `L${index + 1}`,
                sub: phase.current || this.text("editor.current_missing"),
                open,
                toggle: () => (this.open = open ? undefined : index),
                tools: editorTools(
                    index,
                    phases.length,
                    { up: this.text("editor.move_up"), down: this.text("editor.move_down"), remove: this.text("editor.remove") },
                    (by) => this.movePhase(index, by),
                    () => this.removePhase(index),
                ),
                form: () =>
                    html`<ha-form
                        .hass=${this.hass}
                        .data=${phase}
                        .schema=${phaseSchema(this.layoutName)}
                        .computeLabel=${(entry: SchemaEntry) => this.text(`editor.${entry.name}`)}
                        @value-changed=${(event: CustomEvent<{ value: PhaseConfig }>) => this.setPhase(index, event.detail.value)}
                    ></ha-form>`,
            };
        };
        return html`<div class=${phases.length >= MAX_PHASES ? "full-list" : ""}>
            ${editorList(
                phases.map(row),
                { heading: this.text("editor.phases"), none: this.text("editor.phases_none"), add: this.text("editor.phase_add") },
                () => this.addPhase(),
            )}
        </div>`;
    }

    private setPhase(index: number, value: PhaseConfig): void {
        const phases = [...(this.config.phases ?? [])];
        const before = phases[index];
        phases[index] = tidyPhase(value);
        this.commit({ ...this.config, phases }, typedOnly(phases[index], before, ["name"]));
    }

    private movePhase(index: number, by: number): void {
        const phases = [...(this.config.phases ?? [])];
        const target = index + by;
        if (target < 0 || target >= phases.length) return;
        [phases[index], phases[target]] = [phases[target]!, phases[index]!];
        if (this.open === index) this.open = target;
        else if (this.open === target) this.open = index;
        this.commit({ ...this.config, phases });
    }

    private removePhase(index: number): void {
        const phases = (this.config.phases ?? []).filter((_, i) => i !== index);
        if (this.open === index) this.open = undefined;
        else if (this.open !== undefined && this.open > index) this.open -= 1;
        this.commit({ ...this.config, phases });
    }

    private addPhase(): void {
        const phases = this.config.phases ?? [];
        if (phases.length >= MAX_PHASES) return;
        this.open = phases.length;
        this.commit({ ...this.config, phases: [...phases, { current: "" }] });
    }

    private valueChanged(event: CustomEvent<{ value: Record<string, unknown> }>): void {
        // The forms show the defaults. The phases are edited in their own list.
        const config = configOf(event.detail.value, this.config.phases ?? []);
        this.commit({ ...config, type: this.config.type }, typedOnly(config, this.config, ["title"]));
    }

    private commit(config: ElectricityMeterCardConfig, typed = false): void {
        this.config = config;
        this.typing.changed(typed);
    }

    private send(): void {
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    static styles = [
        editorListStyle,
        css`
            /* Three phases are the most a meter has. */
            .full-list .editor-add {
                display: none;
            }
        `,
    ];
}

declare global {
    interface HTMLElementTagNameMap {
        "electricity-meter-card-editor": ElectricityMeterCardEditor;
    }
}
