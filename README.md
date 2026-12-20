# Electricity meter card

Home Assistant dashboard card for an electricity meter's phases, with each phase's current against the main fuse, its
voltage within the allowed band and its power, now and over the last hours.

[![GitHub Release][releases-shield]][releases] [![GitHub Release Date][release-date-shield]][releases] [![Downloads][downloads-shield]][releases] [![Marketplace][marketplace-shield]][marketplace] [![License][license-shield]](LICENSE)

<p>
<img src="https://raw.githubusercontent.com/jesmak/electricity-meter-card/main/docs/images/three-phase-light.png#gh-light-mode-only" width="400" alt="A three-phase meter at 9.19 kW of 17.3 kW, each phase with its current, power and the day's maximum, a bar against the 25 A fuse, a chart of its last 24 hours with the evening's sauna on all three phases, and its voltage within the allowed band, L2 amber at 16.2 A">
<img src="https://raw.githubusercontent.com/jesmak/electricity-meter-card/main/docs/images/three-phase-dark.png#gh-dark-mode-only" width="400" alt="A three-phase meter at 9.19 kW of 17.3 kW, each phase with its current, power and the day's maximum, a bar against the 25 A fuse, a chart of its last 24 hours with the evening's sauna on all three phases, and its voltage within the allowed band, L2 amber at 16.2 A">
<img src="https://raw.githubusercontent.com/jesmak/electricity-meter-card/main/docs/images/compact-light.png#gh-light-mode-only" width="400" alt="The same meter in the compact layout, the total and its bar, the phases' power over the last 24 hours stacked in their colours with the evening's sauna, and each phase as a chip whose background fills against the fuse, L2's amber">
<img src="https://raw.githubusercontent.com/jesmak/electricity-meter-card/main/docs/images/compact-dark.png#gh-dark-mode-only" width="400" alt="The same meter in the compact layout, the total and its bar, the phases' power over the last 24 hours stacked in their colours with the evening's sauna, and each phase as a chip whose background fills against the fuse, L2's amber">
</p>

## What is it?

A card for the meter where the grid comes into the house, read by a P1 or HAN port reader, a clamp meter or anything
else that gives each phase's current. It answers how close each phase is to its fuse right now, how close it has come
today, whether the voltage stays where it should, and what the day has looked like.

Each phase shows its current now with a bar against the fuse, its power, and the window's maximum as a tick on the bar.
Beside them a chart of the current over the window, each period's mean as a line and its lowest and highest value as a
band around it, and under the chart the voltage's range over the window within the allowed band, with the voltage now
on it. Above the phases, the total power against what the fuse allows on all of them, with its maximum. A compact
layout fits the same in three rows, and a line in one.

It reads only Home Assistant's own data, the sensors' states and the recorder's statistics. One to three phases, of
any meter.

## Installation

### With the Marketplace

1. Open Settings › Marketplace, choose Add from link and paste `https://github.com/jesmak/electricity-meter-card`
2. Open Electricity meter card in the Marketplace and choose Install
3. Refresh your browser

### Manual

1. Take `dist/electricity-meter-card.js` from the source code of the [latest release][releases] and copy it to the
   `config/www` folder of your Home Assistant installation
2. In Home Assistant settings, open dashboards, click the three dots at the top right and open resources
3. Add a new resource with the path `/local/electricity-meter-card.js` and type JavaScript
4. Refresh your browser

## Options

Every option can be set in the card's visual editor, except `rows` and `height`, which are set in YAML.

| Name              | Type    | Description                                                                                       | Default                  |
| ----------------- | ------- | ------------------------------------------------------------------------------------------------- | ------------------------ |
| `layout`          | string  | `full`, `compact` or `line`, see [Layouts](#layouts)                                              | `full`                   |
| `phases`          | list    | One to three phases, each with the options below                                                  | required                 |
| `title`           | string  | The card's title. A space hides it. With no title, no icon and no total the whole header goes     | Grid, translated         |
| `icon`            | string  | The icon before the title, or at the start of the line. An empty one (`""`) is no icon            | `mdi:transmission-tower` |
| `icon_color`      | boolean | Whether the icon takes the colour of how loaded the meter is, see [Colours](#colours)             | true                     |
| `power`           | entity  | The meter's total power. With one phase, that phase's power stands in for it                      |                          |
| `fuse`            | number  | The main fuse per phase, in amperes. The current bars and charts are scaled to it                 | 25                       |
| `nominal_voltage` | number  | The grid's nominal voltage. The allowed band is 10 % either side of it                            | 230                      |
| `hours_to_show`   | number  | How many hours back the charts, the voltage range and the maximums reach                          | 24                       |
| `show_range`      | boolean | Draws each period's lowest and highest current as a band around its mean, in the full layout      | true                     |
| `compact_chart`   | string  | The compact layout's chart, `phases` for the phases' power stacked or `total` for the total power | `phases`                 |

Tapping a phase's numbers or its chip opens its current sensor's details, and tapping the total or the line the total
power sensor's. A tap on a chart shows its popup instead.

### Options set in YAML only

| Name     | Type   | Description                                                                                                   | Default                            |
| -------- | ------ | ------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `rows`   | number | The card's height in rows of a sections view, where there is no layout tab, such as a masonry view or a stack | by the layout, see [Sizes](#sizes) |
| `height` | number | The card's height in pixels, for a dashboard fitted by the pixel such as a kiosk. Not in the line layout      |                                    |

Each phase:

| Name      | Type   | Description                                               | Default       |
| --------- | ------ | --------------------------------------------------------- | ------------- |
| `current` | entity | The phase's current                                       | required      |
| `voltage` | entity | The phase's voltage, for the voltage band under its chart |               |
| `power`   | entity | The phase's power, shown under its current                |               |
| `name`    | string | The phase's name                                          | L1, L2 and L3 |

## What it shows

The header shows the total power now, from `power`, or with no `power` the phases' power added up when every phase has
one. Its bar runs to what the fuse allows on all the phases together, phases × fuse × nominal voltage, 17.3 kW for three
phases on 25 A at 230 V. With a total power sensor, `power` or a single phase's own, the tick and the line under the bar
give the window's maximum of the total and when it was. The phases' power added up has no history of its own, so then
they are left out.

Each phase shows its name, its current now, its power, and the window's maximum current. The bar beside them is as tall
as the chart and runs from 0 to the fuse, its tick at the maximum. The chart has the same scale, its grid every 5 A, or
every 10 A over a 40 A fuse. Hover over it, or tap it, for the period's mean, its range and its voltage. A tapped popup
stays until you tap somewhere else or scroll. The hours of the window are along the bottom of the last phase's chart, so
every chart is the same height.

The voltage band runs 13 % either side of nominal. The red marks are the allowed limits, 10 % either side (207 V and
253 V at 230 V, as EN 50160 allows), the middle mark is nominal, the bar is the window's range and the marker in the
theme's text colour the voltage now.

A sensor Home Assistant doesn't have has an info button where its reading would be, with its entity ID behind it. In the
line one button has them all. When none of the sensors is there, the card says only that.

### Layouts

`layout: full` is the card described above.

`layout: compact` keeps the header and the total's bar, then a chart over the window scaled to what the fuse allows,
and each phase as a chip with its name and current. With `compact_chart: phases` the chart stacks the phases' power in
their colours, and with `total` it draws the total power as a line. Stacking needs a power sensor on every phase, and
without them the chart is the total. The chip's background fills from the left to the current's share of the fuse, in a
faint version of the bars' colours so the current stays readable on it, and the window's maximum current is marked by
notches at its edges. The chart has the same popup, with each phase's power and the total when stacked.

`layout: line` is one row. It shows the total power on a disc in its level's colour, the title after it while it fits
whole, and each phase's current with a bar against the fuse, its tick at the window's maximum.

<p>
<img src="https://raw.githubusercontent.com/jesmak/electricity-meter-card/main/docs/images/line-light.png#gh-light-mode-only" width="450" alt="The same meter as a line, 9.19 kW on a green disc beside the title Grid, and the three phases' currents as bars against the fuse, L2 amber at 16.2 A">
<img src="https://raw.githubusercontent.com/jesmak/electricity-meter-card/main/docs/images/line-dark.png#gh-dark-mode-only" width="450" alt="The same meter as a line, 9.19 kW on a green disc beside the title Grid, and the three phases' currents as bars against the fuse, L2 amber at 16.2 A">
</p>

Without any power sensors the card has no total. The header has no total and no bar, the compact chart draws each
phase's current in its colour against the fuse, and the line shows the title in the total's place, its disc in the
colour of the most loaded phase.

### Colours

A phase's current and its bar are green below 60 % of the fuse, amber up to 80 % and red above, and the total's bar the
same against its maximum. The maximums and their ticks take the same colours by the same rule. The icon has the total's
colour, or without a total the most loaded phase's, unless `icon_color` is off. The voltage now is amber within 2 % of
either limit and red outside them. Each phase's chart has a colour of its own. The colours come from the theme's
success, warning and error colours, and the phases' from `--em-phase-1`, `--em-phase-2` and `--em-phase-3`, which a
theme can set.

The bars and their maximum ticks slide to a new value and fade to a new colour over `--em-slide`, 0.6 seconds, unless
the viewer's system asks for reduced motion.

### History

Up to 48 hours the charts and the maximums use the recorder's 5-minute statistics, so a short peak shows. Beyond that
they use its hourly statistics. The card fetches them again every 5 to 6 minutes, or every 15 to 16 with hourly ones. A
sensor the recorder has no statistics for shows its reading now, and its chart says that there is no data.

## Sizes

The card takes a whole section. Under 400 pixels its padding narrows so the charts keep their room.

Its height is in whole rows of a sections view, from the layout tab, or from `rows` where there is none. Without either
the card takes the rows its layout and configuration need, and the layout tab allows no fewer. A `height` in pixels
holds the card to that height instead, wherever the layout tab doesn't set its rows, but never lower than its content
needs with the least charts. In a sections view it then takes the whole rows that height rounds up to.

| Layout    | Rows by default                                                               | At the least                              |
| --------- | ----------------------------------------------------------------------------- | ----------------------------------------- |
| `full`    | 8 for three phases with voltage and power, fewer with fewer phases or sensors | 7 for three phases with voltage and power |
| `compact` | 3                                                                             | 3                                         |
| `line`    | 1                                                                             | 1                                         |

Given more rows, the charts take the room beyond the content. In the full layout every phase is equally tall.

## Examples

### A three-phase P1 reader

```yaml
type: custom:electricity-meter-card
power: sensor.p1_meter_power
phases:
  - current: sensor.p1_meter_current_l1
    voltage: sensor.p1_meter_voltage_l1
    power: sensor.p1_meter_power_l1
  - current: sensor.p1_meter_current_l2
    voltage: sensor.p1_meter_voltage_l2
    power: sensor.p1_meter_power_l2
  - current: sensor.p1_meter_current_l3
    voltage: sensor.p1_meter_voltage_l3
    power: sensor.p1_meter_power_l3
```

### A single phase on a 16 A fuse

<p>
<img src="https://raw.githubusercontent.com/jesmak/electricity-meter-card/main/docs/images/single-phase-light.png#gh-light-mode-only" width="450" alt="A cabin's single phase on a 16 A fuse at 5.4 A, a heater cycling through the night in its chart">
<img src="https://raw.githubusercontent.com/jesmak/electricity-meter-card/main/docs/images/single-phase-dark.png#gh-dark-mode-only" width="450" alt="A cabin's single phase on a 16 A fuse at 5.4 A, a heater cycling through the night in its chart">
</p>

```yaml
type: custom:electricity-meter-card
title: Cabin
fuse: 16
phases:
  - current: sensor.cabin_current
    voltage: sensor.cabin_voltage
    power: sensor.cabin_power
    name: Mains
```

### A 120 V grid over the last 12 hours

```yaml
type: custom:electricity-meter-card
nominal_voltage: 120
fuse: 100
hours_to_show: 12
phases:
  - current: sensor.panel_current_a
    name: Leg A
  - current: sensor.panel_current_b
    name: Leg B
```

## Upgrading from 1.x

A card with `height_mode`, `max_height` or `row_step` shows an error that names them until they are removed.

- **The compact layout** is chosen with `layout: compact`. The card no longer turns compact by itself when held low.
- **`height_mode: fixed` with `height`** keeps its `height` once `height_mode` is removed. Rows in the layout tab of a
  sections view, or `rows` elsewhere, do the same in whole rows, where a row is 64 pixels less the last one's 8.
- **`height_mode: max`, `max_height` and `row_step`** have nothing in their place. The card always ends on whole rows.

The icon before the title is now in the colour of how loaded the meter is. `icon_color: false` leaves out the colour,
and `icon: ""` the icon.

The maximums have an icon in place of the word max, and take the level colours. The hours of the window are inside the
last chart.

## Translating

The card's texts are in `src/localize/languages/`, one JSON file per language, named by its language code. English
and Finnish are there. To add a language, copy `en.json`, translate its texts and open a pull request. A file may name
a region, such as `pt-br.json`. It is used for `pt-BR`, falling back to a file for the language alone (`pt.json`), and
then to English.

## Development

Requires Node 22.13 or newer.

```
npm install
npm run check
```

`npm run check` typechecks, lints, checks formatting, runs the tests and builds `dist/electricity-meter-card.js`, which
is the file the Marketplace installs and is committed to the repository.

| Path                            | What it contains                                                                   |
| ------------------------------- | ---------------------------------------------------------------------------------- |
| `src/electricity-meter-card.ts` | The card itself                                                                    |
| `src/editor.ts`                 | The visual editor                                                                  |
| `src/meter.ts`                  | Readings in the card's units, how loaded a phase is, and the statistics as periods |
| `src/size.ts`                   | The rows each layout needs, by its phases and sensors                              |
| `src/look.ts`                   | Parts of the look shared with the author's other cards                             |
| `src/editor-parts.ts`           | Parts of the editor shared with the author's other cards                           |
| `src/localize/languages/`       | The card's texts, one JSON file per language                                       |
| `docs/screenshots.json`         | The made-up data the README's screenshots are taken from                           |
| `tests/`                        | Tests, run with vitest                                                             |

## Contributing

Pull requests are welcome. Open them against the `dev` branch, where the work for the next release is collected.
`main` holds the latest release and moves only when a new one is made, so this README always describes the released
version.

## Support

Hey dude! Help me out for a couple of :beers: or a :coffee:!

<a href="https://www.buymeacoffee.com/jesmak"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-black.png" height="40" alt="Buy me a coffee"></a>

## License

MIT, see [LICENSE](LICENSE).

[releases-shield]: https://img.shields.io/github/release/jesmak/electricity-meter-card.svg?style=for-the-badge
[release-date-shield]: https://img.shields.io/github/release-date/jesmak/electricity-meter-card?style=for-the-badge
[releases]: https://github.com/jesmak/electricity-meter-card/releases
[downloads-shield]: https://img.shields.io/github/downloads/jesmak/electricity-meter-card/total.svg?style=for-the-badge
[marketplace-shield]: https://img.shields.io/badge/Marketplace-Custom-orange.svg?style=for-the-badge
[marketplace]: https://my.home-assistant.io/redirect/marketplace_repository/?owner=jesmak&repository=electricity-meter-card&category=plugin
[license-shield]: https://img.shields.io/github/license/jesmak/electricity-meter-card.svg?style=for-the-badge
