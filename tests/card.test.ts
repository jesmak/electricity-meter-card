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

    it("refuses a row step it doesn't know", () => {
        expect(() => card({ type: "custom:electricity-meter-card", phases: [phase(1)], row_step: "quarter" })).toThrow();
    });
});

describe("getCardSize", () => {
    // Home Assistant's cardSizeToGridRows (compute-card-grid-size.ts), which its layout editor sets the rows by when fit to
    // content is turned off.
    const gridRows = (size: number) => Math.max(1, Math.ceil((size * 50 + 8) / 64));

    it("gives the layout editor the rows the card fills, not a row more", () => {
        for (const phases of [
            [phase(1)],
            [1, 2, 3].map((n) => phase(n, { voltage: `sensor.voltage_l${n}`, power: `sensor.power_l${n}` })),
        ]) {
            const element = card({ type: "custom:electricity-meter-card", phases });
            expect(gridRows(element.getCardSize())).toBe(element.getGridOptions().min_rows);
        }
    });
});

describe("getGridOptions", () => {
    it("needs three rows for a bare phase and seven for three phases with every sensor", () => {
        expect(card({ type: "custom:electricity-meter-card", phases: [phase(1)] }).getGridOptions()).toMatchObject({
            min_rows: 3,
            min_columns: 12,
        });
        const full = [1, 2, 3].map((n) => phase(n, { voltage: `sensor.voltage_l${n}`, power: `sensor.power_l${n}` }));
        expect(card({ type: "custom:electricity-meter-card", phases: full }).getGridOptions()).toMatchObject({ min_rows: 7 });
    });
});
