import { describe, expect, it } from "vitest";

import { configOf, formData } from "../src/editor";
import type { ElectricityMeterCardConfig } from "../src/types";

const config: ElectricityMeterCardConfig = {
    type: "custom:electricity-meter-card",
    phases: [
        { current: "sensor.current_l1", voltage: "sensor.voltage_l1" },
        { current: "sensor.current_l2", name: "Sauna" },
    ],
    fuse: 35,
};

describe("formData", () => {
    it("flattens the phases and shows the defaults in force", () => {
        expect(formData(config)).toMatchObject({
            phase_count: "2",
            phase_1_current: "sensor.current_l1",
            phase_1_voltage: "sensor.voltage_l1",
            phase_2_name: "Sauna",
            fuse: 35,
            nominal_voltage: 230,
            hours_to_show: 24,
            show_range: true,
            row_step: "full",
        });
    });
});

describe("configOf", () => {
    it("gives back the configuration it was made from, defaults left out", () => {
        expect({ ...configOf(formData(config)), type: config.type }).toEqual(config);
    });

    it("adds a phase with its current still empty when the count goes up", () => {
        const phases = configOf({ ...formData(config), phase_count: "3" }).phases;
        expect(phases).toHaveLength(3);
        expect(phases[2]).toEqual({ current: "" });
    });

    it("drops the phases past the count", () => {
        expect(configOf({ ...formData(config), phase_count: "1" }).phases).toEqual([config.phases[0]]);
    });

    it("leaves out a field cleared in the form", () => {
        const phases = configOf({ ...formData(config), phase_1_voltage: "" }).phases;
        expect(phases[0]).toEqual({ current: "sensor.current_l1" });
    });

    it("keeps an empty title, which may be meant, and leaves out an empty total power", () => {
        const tidied = configOf({ ...formData(config), title: "", power: "" });
        expect(tidied.title).toBe("");
        expect("power" in tidied).toBe(false);
    });
});
