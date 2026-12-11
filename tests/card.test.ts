import { describe, expect, it } from "vitest";

import { ElectricityMeterCard } from "../src/electricity-meter-card";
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

    it("names the options that went with the layouts", () => {
        expect(() => card({ type, phases: [phase(1)], height_mode: "fixed", height: 171 })).toThrow(/height_mode(?!, height)/);
        expect(() => card({ type, phases: [phase(1)], row_step: "half" })).toThrow(/row_step/);
    });
});

describe("getGridOptions", () => {
    it("gives three phases with voltage and power 8 rows by default and 7 at the least", () => {
        expect(card({ type, phases: full }).getGridOptions()).toMatchObject({ rows: 8, min_rows: 7, min_columns: 12 });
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
