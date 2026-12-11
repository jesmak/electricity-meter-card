import { describe, expect, it } from "vitest";

import type { HassEntity } from "../src/hass";
import {
    chartRuns,
    level,
    maxPower,
    peakOf,
    periodOf,
    periodsOf,
    rangeOf,
    reading,
    runsOf,
    share,
    stackOf,
    stackedOf,
    statisticIdsOf,
    voltageLevel,
} from "../src/meter";

const state = (value: string, unit?: string): HassEntity => ({
    entity_id: "sensor.test",
    state: value,
    last_changed: "",
    attributes: unit === undefined ? {} : { unit_of_measurement: unit },
});

describe("reading", () => {
    it("converts to amperes, volts and kilowatts", () => {
        expect(reading(state("1500", "mA"), "current")).toBeCloseTo(1.5);
        expect(reading(state("0.231", "kV"), "voltage")).toBeCloseTo(231);
        expect(reading(state("3373.7", "W"), "power")).toBeCloseTo(3.3737);
        expect(reading(state("1.2", "kW"), "power")).toBe(1.2);
    });

    it("takes a reading with no unit as being in the card's own", () => {
        expect(reading(state("7.8"), "current")).toBe(7.8);
    });

    it("has none for an unavailable sensor, a missing one or a unit it can't convert", () => {
        expect(reading(state("unavailable", "A"), "current")).toBeNull();
        expect(reading(state("", "A"), "current")).toBeNull();
        expect(reading(undefined, "current")).toBeNull();
        expect(reading(state("5", "kWh"), "power")).toBeNull();
    });
});

describe("level", () => {
    it("turns amber at 60 % of the maximum and red at 80 %", () => {
        expect(level(14.9, 25)).toBe("ok");
        expect(level(15, 25)).toBe("warn");
        expect(level(19.9, 25)).toBe("warn");
        expect(level(20, 25)).toBe("alert");
    });

    it("is calm with no maximum", () => {
        expect(level(5, 0)).toBe("ok");
    });
});

describe("voltageLevel", () => {
    it("is an alert outside 207 to 253 V and a warning within 2 % of either limit", () => {
        expect(voltageLevel(230, 230)).toBe("ok");
        expect(voltageLevel(211.2, 230)).toBe("ok");
        expect(voltageLevel(211, 230)).toBe("warn");
        expect(voltageLevel(207, 230)).toBe("warn");
        expect(voltageLevel(206.9, 230)).toBe("alert");
        expect(voltageLevel(248, 230)).toBe("warn");
        expect(voltageLevel(253.1, 230)).toBe("alert");
    });

    it("follows the nominal voltage", () => {
        expect(voltageLevel(120, 120)).toBe("ok");
        expect(voltageLevel(107, 120)).toBe("alert");
    });
});

describe("maxPower", () => {
    it("is the phases times the fuse times the nominal voltage", () => {
        expect(maxPower(3, 25, 230)).toBeCloseTo(17.25);
        expect(maxPower(1, 25, 230)).toBeCloseTo(5.75);
    });
});

describe("periodsOf", () => {
    it("sorts the rows, drops one with no mean and fills a missing min or max with the mean", () => {
        expect(
            periodsOf([
                { start: 2, mean: 3, min: 1, max: 5 },
                { start: 1, mean: 2 },
                { start: 3, mean: null, min: 1, max: 2 },
            ]),
        ).toEqual([
            { start: 1, mean: 2, min: 2, max: 2 },
            { start: 2, mean: 3, min: 1, max: 5 },
        ]);
    });

    it("is empty with no rows", () => {
        expect(periodsOf(undefined)).toEqual([]);
    });
});

describe("periodOf", () => {
    it("fetches 5-minute statistics up to 48 hours and hourly ones beyond", () => {
        expect(periodOf(24).name).toBe("5minute");
        expect(periodOf(48).name).toBe("5minute");
        expect(periodOf(49)).toEqual({ name: "hour", ms: 3_600_000 });
    });
});

describe("peakOf and rangeOf", () => {
    const periods = periodsOf([
        { start: 1, mean: 3, min: 2, max: 8 },
        { start: 2, mean: 5, min: 3, max: 19.7 },
        { start: 3, mean: 4, min: 1, max: 6 },
    ]);

    it("finds the period with the highest maximum", () => {
        expect(peakOf(periods)?.start).toBe(2);
        expect(peakOf([])).toBeUndefined();
    });

    it("counts the reading now in the range", () => {
        expect(rangeOf(periods, 25)).toEqual({ min: 1, max: 25 });
        expect(rangeOf(periods, null)).toEqual({ min: 1, max: 19.7 });
        expect(rangeOf([], 230)).toEqual({ min: 230, max: 230 });
        expect(rangeOf([], null)).toBeUndefined();
    });
});

describe("runsOf", () => {
    it("starts a new run where the recorder has a gap", () => {
        const at = (start: number) => ({ start, mean: 1, min: 1, max: 1 });
        const runs = runsOf([at(0), at(5), at(10), at(25), at(30)], 5);
        expect(runs.map((run) => run.map((p) => p.start))).toEqual([
            [0, 5, 10],
            [25, 30],
        ]);
    });
});

describe("share", () => {
    it("holds a value inside the scale", () => {
        expect(share(12.5, 0, 25)).toBe(0.5);
        expect(share(30, 0, 25)).toBe(1);
        expect(share(-1, 0, 25)).toBe(0);
        expect(share(1, 5, 5)).toBe(0);
    });
});

describe("chartRuns", () => {
    const at = (start: number, mean = 1) => ({ start, mean, min: mean, max: mean });

    it("draws each period at its middle, from the window's start to now at the reading now", () => {
        const runs = chartRuns([at(0), at(5), at(10)], 5, 0, 16, 7);
        expect(runs.map((run) => run.map((p) => p.at))).toEqual([[0, 2.5, 7.5, 12.5, 16]]);
        expect(runs[0]!.at(-1)).toEqual({ at: 16, mean: 7, min: 7, max: 7 });
    });

    it("leaves the edges alone where the recorder has no data near them", () => {
        const runs = chartRuns([at(20), at(25)], 5, 0, 60, 7);
        expect(runs.map((run) => run.map((p) => p.at))).toEqual([[22.5, 27.5]]);
    });

    it("doesn't reach to now without a reading now", () => {
        expect(chartRuns([at(0), at(5)], 5, 0, 12, null)[0]!.map((p) => p.at)).toEqual([0, 2.5, 7.5]);
    });

    it("draws a lone period across its own width", () => {
        const runs = chartRuns([at(0), at(5), at(30)], 5, 0, 60, null);
        expect(runs[1]!.map((p) => p.at)).toEqual([30, 35]);
    });
});

describe("stackOf", () => {
    const p = (start: number, mean: number) => ({ start, mean, min: mean, max: mean });

    it("stacks each phase's mean on the ones before it", () => {
        const layers = stackOf([
            [p(0, 1), p(5, 2)],
            [p(0, 0.5), p(5, 1)],
            [p(0, 2), p(5, 0)],
        ]);
        expect(layers.map((layer) => layer.map((q) => [q.lower, q.upper]))).toEqual([
            [
                [0, 1],
                [0, 2],
            ],
            [
                [1, 1.5],
                [2, 3],
            ],
            [
                [1.5, 3.5],
                [3, 3],
            ],
        ]);
    });

    it("draws only the periods every phase has, and nothing under zero", () => {
        const layers = stackOf([[p(0, 1), p(5, 2)], [p(5, -0.2)]]);
        expect(layers.map((layer) => layer.map((q) => [q.start, q.lower, q.upper]))).toEqual([[[5, 0, 2]], [[5, 2, 2]]]);
    });
});

describe("stackedOf and statisticIdsOf", () => {
    const type = "custom:electricity-meter-card";
    const phases = [1, 2, 3].map((n) => ({
        current: `sensor.current_l${n}`,
        voltage: `sensor.voltage_l${n}`,
        power: `sensor.power_l${n}`,
    }));

    it("stacks the phases' power when asked, or when there is no total power sensor to draw a line from", () => {
        expect(stackedOf({ type, phases })).toBe(true);
        expect(stackedOf({ type, phases, compact_chart: "total" })).toBe(true);
        expect(stackedOf({ type, phases, power: "sensor.power", compact_chart: "total" })).toBe(false);
        expect(stackedOf({ type, phases: [phases[0]!, { current: "sensor.current_l2" }] })).toBe(false);
    });

    it("fetches what each layout draws", () => {
        const config = { type, phases, power: "sensor.power" };
        expect(statisticIdsOf(config, "full")).toHaveLength(10);
        expect(statisticIdsOf(config, "compact")).toEqual([
            "sensor.current_l1",
            "sensor.power_l1",
            "sensor.current_l2",
            "sensor.power_l2",
            "sensor.current_l3",
            "sensor.power_l3",
            "sensor.power",
        ]);
        expect(statisticIdsOf({ ...config, compact_chart: "total" }, "compact")).toEqual([
            "sensor.current_l1",
            "sensor.current_l2",
            "sensor.current_l3",
            "sensor.power",
        ]);
        expect(statisticIdsOf(config, "line")).toEqual(["sensor.current_l1", "sensor.current_l2", "sensor.current_l3"]);
    });

    it("fetches the phases' power for the stack when compact asks for the total with no sensor for it", () => {
        expect(statisticIdsOf({ type, phases, compact_chart: "total" }, "compact")).toContain("sensor.power_l1");
    });
});
