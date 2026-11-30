import { describe, expect, it } from "vitest";

import { chartGrowth } from "../src/growth";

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
