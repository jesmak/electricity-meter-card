/**
 * The card's visual editor: its title, how many phases and each one's sensors, the total power, the fuse, the nominal
 * voltage, the window and the range band, and how the card rounds its height to the rows of a sections view. ha-form
 * has no list, so each phase's fields are flat (`phase_1_current`) in the form and a list in the configuration.
 */
import { LitElement, html, nothing } from "lit";
import type { TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

import type { HomeAssistant } from "./hass";
import { browserLanguage, translate } from "./localize/localize";
import { DEFAULT_FUSE, DEFAULT_HOURS, DEFAULT_NOMINAL_VOLTAGE } from "./meter";
import { rowStepData, rowStepSchema, tidyRowStep } from "./rows";
import type { ElectricityMeterCardConfig, PhaseConfig } from "./types";

interface SchemaEntry {
    name: string;
}

type FormData = Record<string, unknown>;

/** How long typing pauses before the change goes to Home Assistant. */
const TYPING_MS = 350;

const PHASE_FIELDS = ["current", "voltage", "power", "name"] as const;

const sensor = (device_class: string) => ({ entity: { filter: { domain: "sensor", device_class } } });

function schema(config: ElectricityMeterCardConfig, text: (key: string) => string) {
    const count = config.phases?.length || 1;
    const phase = (n: number) => ({
        type: "expandable",
        name: `phase_${n}`,
        flatten: true,
        expanded: n === 1,
        schema: [
            { name: `phase_${n}_current`, required: true, selector: sensor("current") },
            { name: `phase_${n}_voltage`, selector: sensor("voltage") },
            { name: `phase_${n}_power`, selector: sensor("power") },
            { name: `phase_${n}_name`, selector: { text: {} } },
        ],
    });
    return [
        { name: "title", selector: { text: {} } },
        { name: "icon", selector: { icon: {} } },
        {
            name: "phase_count",
            required: true,
            selector: {
                select: { mode: "dropdown", options: [1, 2, 3].map((n) => ({ value: String(n), label: text(`editor.phase_count_${n}`) })) },
            },
        },
        ...Array.from({ length: count }, (_, i) => phase(i + 1)),
        { name: "power", selector: sensor("power") },
        { name: "fuse", selector: { number: { min: 1, max: 1000, mode: "box", unit_of_measurement: "A" } } },
        { name: "nominal_voltage", selector: { number: { min: 1, max: 1000, mode: "box", unit_of_measurement: "V" } } },
        { name: "hours_to_show", selector: { number: { min: 1, max: 168, mode: "box", unit_of_measurement: "h" } } },
        { name: "show_range", selector: { boolean: {} } },
        { type: "expandable", name: "layout_section", flatten: true, schema: rowStepSchema(config, text) },
    ];
}

/** The configuration as the form's flat data, with the defaults in force shown. */
export function formData(config: ElectricityMeterCardConfig): FormData {
    const { phases, ...rest } = rowStepData(config);
    const data: FormData = {
        fuse: DEFAULT_FUSE,
        nominal_voltage: DEFAULT_NOMINAL_VOLTAGE,
        hours_to_show: DEFAULT_HOURS,
        show_range: true,
        ...rest,
        phase_count: String(phases?.length || 1),
    };
    (phases ?? []).forEach((phase, i) => {
        for (const field of PHASE_FIELDS) data[`phase_${i + 1}_${field}`] = phase[field];
    });
    return data;
}

/**
 * The form's flat data as the configuration: the phases as a list as long as the count, a new phase with its current
 * sensor still empty, and the defaults and empty fields left out, so an edited config stays as short as one written by
 * hand.
 */
export function configOf(data: FormData): ElectricityMeterCardConfig {
    const count = Math.min(3, Math.max(1, Number(data.phase_count) || 1));
    const empty = (value: unknown) => value === undefined || value === null || String(value) === "";
    const phases: PhaseConfig[] = [];
    for (let n = 1; n <= count; n++) {
        const phase: Record<string, unknown> = {};
        for (const field of PHASE_FIELDS) {
            const value = data[`phase_${n}_${field}`];
            if (!empty(value)) phase[field] = value;
        }
        phases.push({ current: "", ...phase } as PhaseConfig);
    }
    const config: Record<string, unknown> = { ...data, phases };
    for (const key of Object.keys(config)) if (/^phase_/.test(key)) delete config[key];
    const defaults: Record<string, unknown> = {
        fuse: DEFAULT_FUSE,
        nominal_voltage: DEFAULT_NOMINAL_VOLTAGE,
        hours_to_show: DEFAULT_HOURS,
        show_range: true,
    };
    for (const [key, value] of Object.entries(defaults)) if (config[key] === value) delete config[key];
    for (const key of ["icon", "power", "fuse", "nominal_voltage", "hours_to_show"]) if (empty(config[key])) delete config[key];
    // An empty title is kept, as it may be meant. Only a title never set is left out.
    if (config.title == null) delete config.title;
    return tidyRowStep(config as unknown as ElectricityMeterCardConfig);
}

@customElement("electricity-meter-card-editor")
export class ElectricityMeterCardEditor extends LitElement {
    @property({ attribute: false }) public hass?: HomeAssistant;
    @state() private config: ElectricityMeterCardConfig = { type: "custom:electricity-meter-card", phases: [] };
    /** A typed change waiting to go to Home Assistant, so the card isn't rebuilt on every key. */
    private pending?: number;

    public disconnectedCallback(): void {
        super.disconnectedCallback();
        // A dialog closed right after typing still saves what was typed.
        if (this.pending !== undefined) this.send();
    }

    public setConfig(config: ElectricityMeterCardConfig): void {
        this.config = { ...config };
    }

    protected render(): TemplateResult | typeof nothing {
        if (!this.hass) return nothing;
        return html`<ha-form
            .hass=${this.hass}
            .data=${formData(this.config)}
            .schema=${schema(this.config, (key) => this.text(key))}
            .computeLabel=${(entry: SchemaEntry) => this.label(entry.name)}
            .computeHelper=${(entry: SchemaEntry) => this.helper(entry.name)}
            @value-changed=${this.valueChanged}
        ></ha-form>`;
    }

    private readonly valueChanged = (event: CustomEvent<{ value: FormData }>): void => {
        const value = event.detail.value;
        // A new count is a click and goes at once. Anything else may be typing, which waits for a pause.
        const clicked = value.phase_count !== String(this.config.phases?.length || 1);
        this.config = { ...configOf(value), type: this.config.type };
        window.clearTimeout(this.pending);
        if (clicked) this.send();
        else this.pending = window.setTimeout(() => this.send(), TYPING_MS);
    };

    private send(): void {
        window.clearTimeout(this.pending);
        this.pending = undefined;
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this.config }, bubbles: true, composed: true }));
    }

    private label(name: string): string {
        const field = /^phase_\d_(\w+)$/.exec(name);
        if (field) return this.text(`editor.${field[1]}`);
        const section = /^phase_(\d)$/.exec(name);
        if (section) return this.text("editor.phase").replace("{number}", section[1]!);
        return this.text(`editor.${name === "power" ? "total_power" : name}`);
    }

    private helper(name: string): string | undefined {
        const key = `editor.${name === "power" ? "total_power" : name}_helper`;
        const helper = this.text(key);
        return helper === key ? undefined : helper;
    }

    private language(): string {
        return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
    }

    private text(key: string): string {
        return translate(this.language(), key);
    }
}
