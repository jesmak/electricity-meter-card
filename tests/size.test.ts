import { describe, expect, it } from "vitest";

import { fullContent, hasTotal, heightOf, rowRange, rowsFor, rowsOf } from "../src/size";

const phase = (n: number, extra = {}) => ({ current: `sensor.current_l${n}`, ...extra });
const full = [1, 2, 3].map((n) => phase(n, { voltage: `sensor.voltage_l${n}`, power: `sensor.power_l${n}` }));

describe("rowsFor and heightOf", () => {
    it("take whole rows of 56 px with 8 px between them", () => {
        expect(heightOf(7)).toBe(440);
        expect(rowsFor(440)).toBe(7);
        expect(rowsFor(441)).toBe(8);
    });
});

describe("rowRange", () => {
    it("gives three phases with voltage and power 7 rows at the least and 8 by default", () => {
        expect(rowRange("full", full)).toEqual({ least: 7, preferred: 8 });
    });

    it("gives one phase fewer rows", () => {
        expect(rowRange("full", [full[0]!])).toEqual({ least: 4, preferred: 4 });
    });

    it("gives phases without voltage or power fewer rows", () => {
        expect(rowRange("full", [phase(1), phase(2), phase(3)])).toEqual({ least: 6, preferred: 7 });
    });

    it("gives the compact layout three rows whatever its phases, and the line one", () => {
        expect(rowRange("compact", full)).toEqual({ least: 3, preferred: 3 });
        expect(rowRange("line", full)).toEqual({ least: 1, preferred: 1 });
    });
});

describe("hasTotal", () => {
    it("takes a total power sensor, or a power sensor on every phase", () => {
        expect(hasTotal(full, undefined)).toBe(true);
        expect(hasTotal([phase(1), phase(2)], "sensor.power")).toBe(true);
        expect(hasTotal([phase(1), full[1]!], undefined)).toBe(false);
    });

    it("leaves the total's bar out of the full layout's rows without one", () => {
        expect(fullContent([phase(1), phase(2), phase(3)], 40, false)).toBe(fullContent([phase(1), phase(2), phase(3)], 40) - 34);
        expect(rowRange("full", [phase(1), phase(2), phase(3)], false)).toEqual({ least: 5, preferred: 6 });
    });
});

describe("rowsOf", () => {
    it("takes the rows given, never under the least, and the default without them", () => {
        expect(rowsOf("full", full, undefined)).toBe(8);
        expect(rowsOf("full", full, 10)).toBe(10);
        expect(rowsOf("full", full, 5)).toBe(7);
    });
});
