import { describe, expect, it } from "vitest";

import { configOf, formData, tidyPhase, topSchema } from "../src/editor";
import type { ElectricityMeterCardConfig } from "../src/types";

const config: ElectricityMeterCardConfig = {
    type: "custom:electricity-meter-card",
    phases: [
        { current: "sensor.current_l1", voltage: "sensor.voltage_l1" },
        { current: "sensor.current_l2", name: "Sauna" },
    ],
    power: "sensor.power",
    fuse: 35,
};

describe("formData", () => {
    it("shows the defaults in force and the total power as total_power", () => {
        expect(formData(config)).toMatchObject({
            layout: "full",
            total_power: "sensor.power",
            fuse: 35,
            nominal_voltage: 230,
            hours_to_show: 24,
            show_range: true,
            compact_chart: "phases",
        });
    });
});

describe("configOf", () => {
    it("gives back the configuration it was made from, defaults left out", () => {
        expect(configOf(formData(config), config.phases)).toEqual(config);
    });

    it("keeps a layout or a compact chart other than the default", () => {
        const changed = configOf({ ...formData(config), layout: "compact", compact_chart: "total" }, config.phases);
        expect(changed).toMatchObject({ layout: "compact", compact_chart: "total" });
    });

    it("keeps a title of a space, which hides it, and leaves out a cleared one and an empty total power", () => {
        expect(configOf({ ...formData(config), title: " " }, config.phases).title).toBe(" ");
        const cleared = configOf({ ...formData(config), title: undefined, total_power: "" }, config.phases);
        expect("title" in cleared).toBe(false);
        expect("power" in cleared).toBe(false);
    });
});

describe("the icon", () => {
    it("shows the card's own, which the configuration leaves out, and a cleared one is kept as none", () => {
        expect(formData(config)).toMatchObject({ icon: "mdi:transmission-tower", icon_color: true });
        expect(configOf({ ...formData(config), icon: undefined }, config.phases).icon).toBe("");
        expect(formData({ ...config, icon: "" }).icon).toBe("");
    });

    it("offers its colour only while there is one", () => {
        const names = (icon?: string) => topSchema({ ...config, icon }, (key) => key).map((field) => (field as { name: string }).name);
        expect(names()).toContain("icon_color");
        expect(names("")).not.toContain("icon_color");
    });
});

describe("tidyPhase", () => {
    it("leaves out a field cleared in the form and keeps an empty current, so a new phase keeps its place", () => {
        expect(tidyPhase({ current: "sensor.current_l1", voltage: "", name: "" })).toEqual({ current: "sensor.current_l1" });
        expect(tidyPhase({ current: "" })).toEqual({ current: "" });
    });
});
