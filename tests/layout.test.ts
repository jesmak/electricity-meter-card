import { describe, expect, it } from "vitest";

import { chartGrowth, heldHeight } from "../src/layout";

describe("chartGrowth", () => {
    it("shares the spare room evenly, what doesn't share evenly going to the last chart", () => {
        expect(chartGrowth([0, 0, 0], 10)).toEqual([3, 3, 4]);
        expect(chartGrowth([0, 0, 0], 9)).toEqual([3, 3, 3]);
    });

    it("grows a chart to its phase's numbers before its share", () => {
        expect(chartGrowth([21, 21, 5], 60)).toEqual([41, 41, 25]);
    });

    it("adds up to the spare room and the growth to the numbers, never more", () => {
        const toNumbers = [21, 0, 5];
        expect(chartGrowth(toNumbers, 62).reduce((a, b) => a + b, 0)).toBe(62 + 26);
    });

    it("rounds a measured height's floating-point noise to its pixel, never up past it", () => {
        expect(chartGrowth([20.9999999, 0.4], 0)).toEqual([21, 0]);
    });

    it("grows nothing with no room and no phases", () => {
        expect(chartGrowth([0], 0)).toEqual([0]);
        expect(chartGrowth([], 12)).toEqual([]);
    });
});

describe("heldHeight", () => {
    it("is the rows set in a sections view's layout tab", () => {
        expect(heldHeight({ grid_options: { rows: 3 } }, "grid")).toEqual({ px: 184, upTo: false });
        expect(heldHeight({ layout_options: { grid_rows: 7 } }, "grid")).toEqual({ px: 440, upTo: false });
        expect(heldHeight({ grid_options: { rows: "auto" } }, "grid")).toBeUndefined();
    });

    it("is the height or the most height set in YAML outside a sections view", () => {
        expect(heldHeight({ height_mode: "fixed", height: 171 }, undefined)).toEqual({ px: 171, upTo: false });
        expect(heldHeight({ height: 171 }, undefined)).toEqual({ px: 171, upTo: false });
        expect(heldHeight({ height_mode: "max", max_height: 200 }, undefined)).toEqual({ px: 200, upTo: true });
    });

    it("is nothing on automatic height, or with rows outside a sections view", () => {
        expect(heldHeight({}, "grid")).toBeUndefined();
        expect(heldHeight({ grid_options: { rows: 3 } }, undefined)).toBeUndefined();
    });
});
