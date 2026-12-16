import { afterEach, describe, expect, it, vi } from "vitest";

import { ElectricityMeterCard } from "../src/electricity-meter-card";
import type { HomeAssistant } from "../src/hass";
import type { ElectricityMeterCardConfig } from "../src/types";

const card = (config: unknown) => {
    const element = document.createElement("electricity-meter-card") as ElectricityMeterCard;
    element.setConfig(config as ElectricityMeterCardConfig);
    return element;
};

const phase = (n: number, extra = {}) => ({ current: `sensor.current_l${n}`, ...extra });
const full = [1, 2, 3].map((n) => phase(n, { voltage: `sensor.voltage_l${n}`, power: `sensor.power_l${n}` }));
const type = "custom:electricity-meter-card";

describe("setConfig", () => {
    it("takes one to three phases", () => {
        for (const count of [1, 2, 3]) {
            expect(() => card({ type, phases: [1, 2, 3].slice(0, count).map((n) => phase(n)) })).not.toThrow();
        }
    });

    it("takes a phase whose current sensor is still to be picked, as the editor adds one", () => {
        expect(() => card({ type, phases: [phase(1), { current: "" }] })).not.toThrow();
    });

    it("refuses no phases, more than three, or a phase without its current", () => {
        for (const phases of [undefined, [], [1, 2, 3, 4].map((n) => phase(n)), [{ voltage: "sensor.voltage_l1" }], [null]]) {
            expect(() => card({ type, phases }), JSON.stringify(phases)).toThrow();
        }
    });

    it("refuses a fuse, a nominal voltage, a window or rows that aren't a positive number", () => {
        for (const bad of [{ fuse: 0 }, { fuse: "25" }, { nominal_voltage: -230 }, { hours_to_show: Number.NaN }, { rows: 0 }]) {
            expect(() => card({ type, phases: [phase(1)], ...bad }), JSON.stringify(bad)).toThrow();
        }
        expect(() => card({ type, phases: [phase(1)], height: "171" })).toThrow();
    });

    it("refuses a layout or a compact chart it doesn't know", () => {
        expect(() => card({ type, phases: [phase(1)], layout: "tall" })).toThrow();
        expect(() => card({ type, phases: [phase(1)], compact_chart: "lines" })).toThrow();
    });

    it("refuses an icon_color that isn't true or false, and takes a title YAML read as a number", () => {
        expect(() => card({ type, phases: [phase(1)], icon_color: "red" })).toThrow(/icon_color/);
        expect(() => card({ type, phases: [phase(1)], title: 2026 }).getGridOptions()).not.toThrow();
    });

    it("names the options that went with the layouts", () => {
        expect(() => card({ type, phases: [phase(1)], height_mode: "fixed", height: 171 })).toThrow(/height_mode(?!, height)/);
        expect(() => card({ type, phases: [phase(1)], row_step: "half" })).toThrow(/row_step/);
    });
});

describe("getGridOptions", () => {
    it("gives three phases with voltage and power 8 rows by default and 7 at the least", () => {
        expect(card({ type, phases: full }).getGridOptions()).toMatchObject({ rows: 8, min_rows: 7, min_columns: 12, max_columns: 12 });
    });

    it("gives one phase fewer rows", () => {
        expect(card({ type, phases: [full[0]] }).getGridOptions()).toMatchObject({ rows: 4, min_rows: 4 });
    });

    it("gives the compact layout three rows at the least, which the layout tab may raise", () => {
        const options = card({ type, phases: full, layout: "compact" }).getGridOptions();
        expect(options).toMatchObject({ rows: 3, min_rows: 3 });
        expect(options).not.toHaveProperty("max_rows");
    });

    it("locks the line to one row", () => {
        expect(card({ type, phases: full, layout: "line" }).getGridOptions()).toMatchObject({ rows: 1, min_rows: 1, max_rows: 1 });
    });

    it("gives a sections view whose layout tab sets no rows the rows set in YAML", () => {
        const yaml = card({ type, phases: full, rows: 10 });
        yaml.layout = "grid";
        expect(yaml.getGridOptions()).toMatchObject({ rows: 10, min_rows: 7 });
    });
});

describe("getCardSize", () => {
    // Home Assistant's cardSizeToGridRows (compute-card-grid-size.ts), which its layout editor sets the rows by when fit to
    // content is turned off.
    const gridRows = (size: number) => Math.max(1, Math.ceil((size * 50 + 8) / 64));

    it("gives the layout editor the rows the card is drawn at, not a row more", () => {
        expect(gridRows(card({ type, phases: full }).getCardSize())).toBe(8);
        expect(gridRows(card({ type, phases: full, layout: "compact" }).getCardSize())).toBe(3);
        expect(gridRows(card({ type, phases: full, layout: "line" }).getCardSize())).toBe(1);
    });

    it("follows the layout tab's rows in a sections view, and rows in YAML elsewhere, never under the least", () => {
        const held = card({ type, phases: full, grid_options: { rows: 10 } });
        held.layout = "grid";
        expect(gridRows(held.getCardSize())).toBe(10);
        expect(gridRows(card({ type, phases: full, layout: "compact", rows: 5 }).getCardSize())).toBe(5);
        expect(gridRows(card({ type, phases: full, rows: 2 }).getCardSize())).toBe(7);
    });

    it("takes a height in pixels, never under what the content needs, and gives the layout tab its whole rows", () => {
        const kiosk = card({ type, phases: full, layout: "compact", height: 171 });
        expect(kiosk.getCardSize()).toBe(170 / 50);
        expect(kiosk.getGridOptions()).toMatchObject({ rows: 3, min_rows: 3 });
        expect(card({ type, phases: full, layout: "compact", height: 100 }).getCardSize()).toBe(163 / 50);
        expect(card({ type, phases: full, height: 600 }).getGridOptions()).toMatchObject({ rows: 10, min_rows: 7 });
    });

    it("gives the layout tab's rows the say over a height in a sections view", () => {
        const held = card({ type, phases: full, height: 600, grid_options: { rows: 8 } });
        held.layout = "grid";
        expect(gridRows(held.getCardSize())).toBe(8);
    });
});

describe("what the card shows", () => {
    const HOUR = 3_600_000;
    const sensor = (state: string, device_class: string, unit: string) => ({
        entity_id: "",
        state,
        last_changed: "",
        attributes: { device_class, unit_of_measurement: unit },
    });
    const STATES = Object.fromEntries(
        [1, 2, 3].flatMap((n) => [
            [`sensor.current_l${n}`, sensor("5", "current", "A")],
            [`sensor.voltage_l${n}`, sensor("230", "voltage", "V")],
            [`sensor.power_l${n}`, sensor("1.1", "power", "kW")],
        ]),
    );
    const without = (...ids: string[]) => Object.fromEntries(Object.entries(STATES).filter(([id]) => !ids.includes(id)));
    const hass = (states: object = STATES, rows = 3): HomeAssistant =>
        ({
            states,
            locale: { language: "en" },
            callWS: async (message: { statistic_ids: string[] }) =>
                Object.fromEntries(
                    message.statistic_ids.map((id) => [
                        id,
                        Array.from({ length: rows }, (_, k) => ({ start: Date.now() - HOUR + k * 300_000, mean: 1, min: 1, max: 1 })),
                    ]),
                ),
        }) as unknown as HomeAssistant;
    const drawn = async (config: object, state = hass()) => {
        const element = card({ type, phases: full, ...config });
        element.hass = state;
        document.body.append(element);
        await element.updateComplete;
        await new Promise((resolve) => setTimeout(resolve, 0));
        await element.updateComplete;
        return element.shadowRoot!;
    };
    const words = (root: ParentNode) => [...root.querySelectorAll(".look-message-words")].map((node) => node.textContent);
    const ids = (root: ParentNode) => [...root.querySelectorAll(".look-ids")].map((node) => node.textContent?.trim());

    afterEach(() => {
        document.body.innerHTML = "";
        vi.restoreAllMocks();
    });

    it("opens the sensor a part stands for, with a click or the keyboard's button", async () => {
        const root = await drawn({ power: "sensor.power_l1" });
        const opened: string[] = [];
        root.host.addEventListener("hass-more-info", (event) => opened.push((event as CustomEvent<{ entityId: string }>).detail.entityId));
        root.querySelector<HTMLElement>(".now .current")!.click();
        root.querySelector<HTMLElement>(".total-now .cover")!.click();
        expect(opened).toEqual(["sensor.current_l1", "sensor.power_l1"]);
    });

    it("has its own icon in the colour of the load, another or none, and no colour with icon_color off", async () => {
        const disc = (root: ParentNode) => {
            const found = root.querySelector(".look-disc");
            return found && [found.querySelector("ha-icon")?.getAttribute("icon"), found.getAttribute("style")];
        };
        for (const layout of ["full", "compact", "line"]) {
            expect(disc(await drawn({ layout }))).toEqual(["mdi:transmission-tower", "--look-state: var(--em-ok)"]);
            expect(disc(await drawn({ layout, icon: "mdi:flash", icon_color: false }))).toEqual(["mdi:flash", null]);
            expect(disc(await drawn({ layout, icon: "" }))).toBeNull();
        }
    });

    it("leaves the header out with no title, no icon and no total, and takes fewer rows", async () => {
        const bare = { phases: [phase(1)], title: " ", icon: "" };
        expect((await drawn(bare)).querySelector(".look-header")).toBeNull();
        expect(card({ type, ...bare }).getGridOptions()).toMatchObject({ min_rows: 2 });
        expect(card({ type, ...bare, icon: undefined }).getGridOptions()).toMatchObject({ min_rows: 3 });
        expect((await drawn({ title: " ", icon: "" })).querySelector(".look-header .big")).not.toBeNull();
    });

    it("says so when no sensor is chosen or none of them is there, with only its icon and title and at the same height", async () => {
        const none = await drawn({ phases: [{ current: "" }] });
        expect(words(none)).toEqual(["Select a current sensor in the card's settings"]);
        const gone = await drawn({}, hass({}));
        expect(words(gone)).toEqual(["9 sensors not found"]);
        expect(gone.querySelector(".big, .chips, .phase")).toBeNull();
        expect(gone.querySelector(".look-title")?.textContent).toBe("Grid");
        expect(gone.querySelector("ha-card")?.getAttribute("style")).toBe("height: 504px");
        const line = await drawn({ layout: "line", phases: [phase(1)] }, hass({}));
        expect(line.querySelector(".look-beside")).not.toBeNull();
        expect(words(line)).toEqual(["Sensor not found"]);
    });

    it("shows a missing sensor's ID where its reading would be", async () => {
        const states = without("sensor.current_l1", "sensor.voltage_l2", "sensor.power_l3");
        const root = await drawn({ power: "sensor.gone" }, hass(states));
        expect(ids(root)).toEqual(["sensor.gone", "sensor.current_l1", "sensor.voltage_l2", "sensor.power_l3"]);
        expect(words(root)).toEqual(["Sensor not found"]);
        expect(root.querySelector(".phase .now")?.classList.contains("tap")).toBe(false);
        expect(ids(await drawn({ layout: "line", power: "sensor.gone" }, hass(states)))).toEqual(["sensor.current_l1sensor.gone"]);
    });

    it("doesn't open the sensor a part stands for from the info button in it", async () => {
        const root = await drawn({}, hass(without("sensor.power_l3")));
        const opened = vi.fn();
        root.host.addEventListener("hass-more-info", opened);
        const button = root.querySelector(".now.tap .look-ids-button")!;
        // happy-dom has no popovers.
        (button.nextElementSibling as HTMLElement).togglePopover = () => true;
        button.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true, cancelable: true }));
        expect(opened).not.toHaveBeenCalled();
    });

    it("shows a dash for a phase's power that is unavailable, and nothing for a phase without a power sensor", async () => {
        const off = { ...STATES, "sensor.power_l1": sensor("unavailable", "power", "kW") };
        const power = (root: ParentNode) => root.querySelector(".now .sub:not(.peak)")?.textContent;
        expect(power(await drawn({ phases: [full[0]] }, hass(off, 0)))).toBe("–");
        expect(power(await drawn({ phases: [phase(1)] }))).toBeUndefined();
    });

    it("says so in a chart the recorder has nothing for, or when it doesn't answer, and not before", async () => {
        expect(words(await drawn({}, hass(STATES, 0)))).toEqual(["No data", "No data", "No data"]);
        expect(words(await drawn({ layout: "compact" }, hass(STATES, 0)))).toEqual(["No data"]);
        expect(words(await drawn({ layout: "compact" }))).toEqual([]);
        vi.spyOn(console, "warn").mockImplementation(() => undefined);
        const failing = { ...hass(), callWS: () => Promise.reject(new Error("no recorder")) } as unknown as HomeAssistant;
        expect(words(await drawn({ layout: "compact" }, failing))).toEqual(["No data"]);
        const waiting = { ...hass(), callWS: () => new Promise(() => undefined) } as unknown as HomeAssistant;
        expect(words(await drawn({ layout: "compact" }, waiting))).toEqual([]);
    });
});
