import { describe, expect, it } from "vitest";

import { ElectricityMeterCard } from "../src/electricity-meter-card";
import type { ElectricityMeterCardConfig } from "../src/types";

const card = (config: unknown) => {
    const element = document.createElement("electricity-meter-card") as ElectricityMeterCard;
    element.setConfig(config as ElectricityMeterCardConfig);
    return element;
};

const phase = (n: number, extra = {}) => ({ current: `sensor.current_l${n}`, ...extra });

describe("setConfig", () => {
    it("takes one to three phases", () => {
        for (const count of [1, 2, 3]) {
            expect(() =>
                card({ type: "custom:electricity-meter-card", phases: [1, 2, 3].slice(0, count).map((n) => phase(n)) }),
            ).not.toThrow();
        }
    });

    it("takes a phase whose current sensor is still to be picked, as the editor adds one", () => {
        expect(() => card({ type: "custom:electricity-meter-card", phases: [phase(1), { current: "" }] })).not.toThrow();
    });

    it("refuses no phases, more than three, or a phase without its current", () => {
        for (const phases of [undefined, [], [1, 2, 3, 4].map((n) => phase(n)), [{ voltage: "sensor.voltage_l1" }], [null]]) {
            expect(() => card({ type: "custom:electricity-meter-card", phases }), JSON.stringify(phases)).toThrow();
        }
    });

    it("refuses a fuse, a nominal voltage or a window that isn't a positive number", () => {
        for (const bad of [{ fuse: 0 }, { fuse: "25" }, { nominal_voltage: -230 }, { hours_to_show: Number.NaN }]) {
            expect(() => card({ type: "custom:electricity-meter-card", phases: [phase(1)], ...bad }), JSON.stringify(bad)).toThrow();
        }
    });

    it("refuses a height mode it doesn't know, or a height that isn't a positive number of pixels", () => {
        for (const bad of [{ height_mode: "tall" }, { height: -1 }, { height: "171" }, { max_height: 0 }]) {
            expect(() => card({ type: "custom:electricity-meter-card", phases: [phase(1)], ...bad }), JSON.stringify(bad)).toThrow();
        }
    });

    it("refuses a row step it doesn't know", () => {
        expect(() => card({ type: "custom:electricity-meter-card", phases: [phase(1)], row_step: "quarter" })).toThrow();
    });
});

const full = [1, 2, 3].map((n) => phase(n, { voltage: `sensor.voltage_l${n}`, power: `sensor.power_l${n}` }));
const compact = (element: ElectricityMeterCard) => (element as unknown as { compact: boolean }).compact;

describe("getCardSize", () => {
    // Home Assistant's cardSizeToGridRows (compute-card-grid-size.ts), which its layout editor sets the rows by when fit to
    // content is turned off.
    const gridRows = (size: number) => Math.max(1, Math.ceil((size * 50 + 8) / 64));

    it("gives the layout editor the rows the full layout fills, not a row more", () => {
        expect(gridRows(card({ type: "custom:electricity-meter-card", phases: [phase(1)] }).getCardSize())).toBe(3);
        expect(gridRows(card({ type: "custom:electricity-meter-card", phases: full }).getCardSize())).toBe(7);
    });

    it("gives the height the card is held to, by rows or a fixed height", () => {
        const rows = card({ type: "custom:electricity-meter-card", phases: full, grid_options: { rows: 7 } });
        rows.layout = "grid";
        expect(gridRows(rows.getCardSize())).toBe(7);
        expect(
            gridRows(card({ type: "custom:electricity-meter-card", phases: full, height_mode: "fixed", height: 440 }).getCardSize()),
        ).toBe(7);
        expect(
            gridRows(card({ type: "custom:electricity-meter-card", phases: full, height_mode: "fixed", height: 171 }).getCardSize()),
        ).toBe(3);
    });

    it("gives the content's height when the card only grows up to a limit above it", () => {
        expect(
            gridRows(card({ type: "custom:electricity-meter-card", phases: full, height_mode: "max", max_height: 600 }).getCardSize()),
        ).toBe(7);
    });
});

describe("getGridOptions", () => {
    it("lets the card be as low as its compact layout, three rows with a total power sensor and two without", () => {
        expect(card({ type: "custom:electricity-meter-card", power: "sensor.power", phases: full }).getGridOptions()).toMatchObject({
            min_rows: 3,
            min_columns: 12,
        });
        expect(card({ type: "custom:electricity-meter-card", phases: [1, 2, 3].map((n) => phase(n)) }).getGridOptions()).toMatchObject({
            min_rows: 2,
        });
    });
});

describe("the compact layout", () => {
    it("is shown when the card is held lower than the full layout needs", () => {
        expect(compact(card({ type: "custom:electricity-meter-card", phases: full, height_mode: "fixed", height: 171 }))).toBe(true);
        const held = card({ type: "custom:electricity-meter-card", phases: full, grid_options: { rows: 3 } });
        held.layout = "grid";
        expect(compact(held)).toBe(true);
    });

    it("isn't shown on automatic height, or when the card is held as high as the full layout needs", () => {
        expect(compact(card({ type: "custom:electricity-meter-card", phases: full }))).toBe(false);
        expect(compact(card({ type: "custom:electricity-meter-card", phases: full, height_mode: "fixed", height: 430 }))).toBe(false);
        const held = card({ type: "custom:electricity-meter-card", phases: full, grid_options: { rows: 7 } });
        held.layout = "grid";
        expect(compact(held)).toBe(false);
    });
});
