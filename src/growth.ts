/**
 * What each phase's chart grows by, in whole pixels: first to its phase's numbers, `toNumbers` pixels each where they are
 * taller than the chart and what is under it, and then its share of the `spare` room the card has left over on its rows.
 * What doesn't share evenly goes to the last chart. Rounded down, so the charts never push the card past the rows it
 * fills, with 0.01 px of room for floating-point noise in the measured heights.
 */
export function chartGrowth(toNumbers: number[], spare: number): number[] {
    const each = toNumbers.length ? Math.floor(spare / toNumbers.length) : 0;
    const rest = spare - each * toNumbers.length;
    return toNumbers.map((own, i) => Math.floor(own + each + (i === toNumbers.length - 1 ? rest : 0) + 0.01));
}
