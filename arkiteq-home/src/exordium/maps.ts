import zone1 from "../images/exordium/zone-1.webp";
import zone2 from "../images/exordium/zone-2.webp";

export type SquareKind = "main" | "side" | "grind" | "gather" | "craft";
/** Percentages of the map. `view` is the spot the pop-up zooms in on. */
interface Spot {
    x: number;
    y: number;
    view: [x: number, y: number];
}

interface ZoneMap {
    image: string;
    /** Name plates sit just above `y`, whatever the height of the screen. */
    plates: Record<string, {x: number; y: number}>;
    squares: Record<string, Spot>;
    /** Cards at the edges of the map that lead to the neighbouring zones. */
    exits: {zone: number; x: number; y: number}[];
}

/** One map per zone. Squares are keyed by subzone and action, such as "mine:grind". */
export const MAPS: ZoneMap[] = [
    {
        image: zone1,
        plates: {meadow: {x: 25, y: 30}},
        squares: {
            "meadow:main": {x: 17.5, y: 31, view: [37, 15]},
            "meadow:side": {x: 32.5, y: 30.2, view: [45, 60]},
            "meadow:grind": {x: 25, y: 42.5, view: [20, 38]},
        },
        exits: [{zone: 1, x: 68, y: 94}],
    },
    {
        image: zone2,
        plates: {mine: {x: 80, y: 13.7}, forest: {x: 17.5, y: 56}, lake: {x: 74, y: 71.9}},
        squares: {
            "mine:main": {x: 9, y: 15, view: [55, 9]},
            "mine:side": {x: 23.8, y: 13.9, view: [30, 17]},
            "mine:grind": {x: 76.8, y: 14.5, view: [14, 6]},
            "mine:gather": {x: 92.2, y: 13.7, view: [80, 10]},
            "forest:main": {x: 27.5, y: 60.8, view: [21, 91]},
            "forest:side": {x: 42.6, y: 61.6, view: [38, 52]},
            "forest:grind": {x: 26.3, y: 73.2, view: [22, 44]},
            "forest:gather": {x: 41.4, y: 74, view: [40, 78]},
            "lake:main": {x: 68.2, y: 71.9, view: [74, 53]},
            "lake:side": {x: 83.6, y: 72.7, view: [88, 52]},
            "lake:grind": {x: 69.4, y: 84.1, view: [60, 62]},
            "lake:gather": {x: 84.8, y: 84.9, view: [76, 72]},
            "village:craft": {x: 89, y: 33.5, view: [61, 35]},
        },
        exits: [{zone: 0, x: 39, y: 1.2}],
    },
];
