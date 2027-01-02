/**
 * Every number of the Exordium prototype lives here, so the balance can be tuned without touching the code.
 * They come from the project's simulation (simulacao/config.toml, 2 January 2027). Names are provisional.
 */

export type Slot = "weapon" | "head" | "body" | "feet";
export type Material = "iron" | "fibre" | "essence";
export type Profession = "Weaponsmith" | "Armorsmith" | "Enchanting";
/** What a quest gives besides XP and gold: a piece of gear, or the special recipe of your profession. */
export type Prize = {slot: Slot; power: number} | "recipe" | null;

export interface Quest {
    id: string;
    name: string;
    sub: string;
    level: number;
    cubes: number;
    power: number;
    xp: number;
    gold: number;
    prize: Prize;
}

export interface Subzone {
    id: string;
    name: string;
    level: number;
    material: Material | null;
    /** What you fight and what you gather there, for the pop-ups. */
    foes: string;
    source: string;
}

export interface Zone {
    name: string;
    /** Whether enemies push back on the subzones, day after day. */
    contested: boolean;
    junkGold: number;
    coins: number;
    materialPrice: number;
    shop: Partial<Record<Slot, {power: number; price: number}>>;
    subzones: Subzone[];
    main: Quest[];
    side: Quest[];
}

export interface Recipe {
    id: string;
    level: number;
    source: "level" | "shop" | "quest";
    price: number;
    materials: Partial<Record<Material, number>>;
    /** Power of the piece it makes. Enchants use ENCHANT_POWER. */
    power: number;
    /** Slots it can make, or "enchant". */
    makes: Slot[] | "enchant";
    sells: number;
}

export const CUBES_PER_DAY = 24;
export const CUBES_PER_HOUR = 2;

/** Order of every list below: Hard, Normal, Easy, Trivial. */
export const DIFFICULTY = {
    /** Content level minus yours, from which each difficulty starts. Anything lower is Trivial. */
    hardFrom: 2,
    normalFrom: -1,
    easyFrom: -3,
    effort: [2, 0, -1, -2],
    grindXp: [1.5, 1, 0.5, 0.1],
    craftCubes: [4, 2, 1, 1],
    craftXp: [6, 4, 2, 1],
};

export const GRIND = {cubes: 4, xp: [10, 8, 6, 4, 2]};
export const GATHER = {cubes: 4, xp: 2, amount: 3, levelsPerExtra: 3, max: 5};
export const MAIN_QUESTS_PER_DAY = 2;
export const TRAVEL_CUBES = 2;
export const ENCHANT_POWER = 1;

/** XP from one level to the next: first, first + step, first + 2 steps... */
export const LEVEL_XP = {first: 30, step: 15};
export const PROFESSION_XP = {first: 8, step: 2};
export const STARTING_GOLD = 0;

/** Main quests of zone 2 you need before each action opens. */
export const OPENS_AFTER = {gather: 1, craft: 2};

/** Enemy track of a subzone. It is lost at the end and reopens halfway. */
export const TRACK = {start: 1, end: 5, reopens: 3, nothing: 1, gather: 0, grind: -1, quest: -2};

/** Out of 100 loot cards. In zones without materials, a material card counts as junk. */
export const LOOT = {junk: 50, material: 30, gold: 15, gear: 5};

/** Used gear sells for this share of its shop price, or of fallback x power when no shop has it. */
export const RESALE = {share: 0.15, fallback: 15};

type QuestRow = [id: string, name: string, sub: string, level: number, cubes: number, power: number, xp: number, gold: number, prize?: Prize];
const quests = (rows: QuestRow[]): Quest[] =>
    rows.map(([id, name, sub, level, cubes, power, xp, gold, prize = null]) => ({id, name, sub, level, cubes, power, xp, gold, prize}));

export const ZONES: Zone[] = [
    {
        name: "Zone 1",
        contested: false,
        junkGold: 1,
        coins: 3,
        materialPrice: 0,
        shop: {weapon: {power: 2, price: 40}, body: {power: 1, price: 15}, feet: {power: 1, price: 15}},
        subzones: [{id: "meadow", name: "Meadow", level: 2, material: null, foes: "Wild boars", source: ""}],
        main: quests([
            ["1P1", "A light in the farmhouse", "meadow", 1, 4, 1, 10, 4],
            ["1P2", "The broken bridge", "meadow", 2, 8, 2, 20, 8, {slot: "body", power: 1}],
            ["1P3", "Smoke at the watchtower", "meadow", 3, 8, 3, 20, 8],
            ["1P4", "Clear the road", "meadow", 4, 12, 4, 30, 12, {slot: "weapon", power: 2}],
        ]),
        side: quests([
            ["1S1", "Lost sheep", "meadow", 1, 4, 1, 10, 4],
            ["1S2", "Boots in the mud", "meadow", 2, 4, 2, 10, 4, {slot: "feet", power: 1}],
            ["1S3", "The old well", "meadow", 3, 4, 4, 10, 4],
        ]),
    },
    {
        name: "Zone 2",
        contested: true,
        junkGold: 2,
        coins: 6,
        materialPrice: 5,
        shop: {
            weapon: {power: 3, price: 120},
            head: {power: 1, price: 40},
            body: {power: 1, price: 40},
            feet: {power: 1, price: 40},
        },
        // From the nearest to the farthest from the entrance.
        subzones: [
            {id: "mine", name: "Mine", level: 5, material: "iron", foes: "Cave spiders", source: "Iron vein"},
            {id: "forest", name: "Forest", level: 8, material: "fibre", foes: "Grey wolves", source: "Fibre plants"},
            {id: "lake", name: "Lake", level: 11, material: "essence", foes: "Shore raiders", source: "Water essence"},
        ],
        main: quests([
            ["2P1", "Voices in the mine", "mine", 5, 4, 5, 12, 5],
            ["2P2", "The sealed shaft", "mine", 6, 4, 9, 12, 5],
            ["2P3", "Light the forge", "mine", 6, 8, 10, 24, 10],
            ["2P4", "Tracks to the forest", "forest", 7, 4, 11, 12, 5, {slot: "head", power: 1}],
            ["2P5", "The spider nest", "mine", 7, 8, 11, 24, 10],
            ["2P6", "The oldest tree", "forest", 8, 8, 12, 24, 10],
            ["2P7", "Howls at dusk", "forest", 7, 8, 13, 24, 10],
            ["2P8", "Boats with no flag", "lake", 8, 8, 14, 24, 10, {slot: "weapon", power: 3}],
            ["2P9", "The hidden camp", "forest", 9, 8, 14, 24, 10],
            ["2P10", "Message in a bottle", "lake", 8, 4, 15, 12, 5],
            ["2P11", "The pack leader", "forest", 9, 8, 16, 24, 10],
            ["2P12", "Retake the jetty", "lake", 9, 8, 17, 24, 10],
            ["2P13", "Under the water", "lake", 9, 8, 17, 24, 10],
            ["2P14", "The raider captain", "lake", 10, 12, 18, 36, 15],
        ]),
        side: quests([
            ["2S1", "Loose rails", "mine", 5, 4, 6, 12, 5],
            ["2S2", "Mushrooms for the inn", "forest", 6, 4, 9, 12, 5],
            ["2S3", "Nets and hooks", "lake", 7, 8, 13, 24, 10],
            ["2S4", "The missing miner", "mine", 7, 4, 8, 12, 5],
            ["2S5", "Traps in the grass", "forest", 8, 4, 12, 12, 5],
            ["2S6", "The drowned workshop", "lake", 9, 8, 15, 24, 10, "recipe"],
            ["2S7", "A cart of iron", "mine", 8, 4, 11, 12, 5],
            ["2S8", "The silent shrine", "forest", 9, 8, 14, 24, 10],
            ["2S9", "Lights on the lake", "lake", 10, 8, 17, 24, 10],
        ]),
    },
];

export const PROFESSIONS: Record<Profession, {about: string; recipes: Recipe[]}> = {
    Weaponsmith: {
        about: "Makes better weapons",
        recipes: [
            {id: "W1", level: 1, source: "level", price: 0, materials: {iron: 3, fibre: 1}, power: 3, makes: ["weapon"], sells: 22},
            {id: "W2", level: 2, source: "level", price: 0, materials: {iron: 3, fibre: 1}, power: 4, makes: ["weapon"], sells: 22},
            {id: "W3", level: 3, source: "shop", price: 80, materials: {iron: 4, fibre: 1}, power: 5, makes: ["weapon"], sells: 28},
            {id: "W4", level: 4, source: "quest", price: 0, materials: {iron: 4, fibre: 2}, power: 5, makes: ["weapon"], sells: 33},
        ],
    },
    Armorsmith: {
        about: "Makes better helmets, armour and boots",
        recipes: [
            {id: "A1", level: 1, source: "level", price: 0, materials: {iron: 2, fibre: 2}, power: 1, makes: ["head", "body", "feet"], sells: 22},
            {id: "A2", level: 2, source: "level", price: 0, materials: {iron: 2, fibre: 2}, power: 2, makes: ["body"], sells: 22},
            {id: "A3", level: 3, source: "shop", price: 80, materials: {iron: 3, fibre: 2}, power: 2, makes: ["head", "feet"], sells: 28},
            {id: "A4", level: 4, source: "quest", price: 0, materials: {iron: 3, fibre: 3}, power: 2, makes: ["head", "body", "feet"], sells: 33},
        ],
    },
    Enchanting: {
        about: "Adds 1 power to a piece you wear",
        recipes: [
            {id: "E1", level: 1, source: "level", price: 0, materials: {essence: 3, fibre: 1}, power: 0, makes: "enchant", sells: 22},
            {id: "E2", level: 2, source: "level", price: 0, materials: {essence: 3, fibre: 1}, power: 0, makes: "enchant", sells: 22},
            {id: "E3", level: 3, source: "shop", price: 80, materials: {essence: 4, fibre: 1}, power: 0, makes: "enchant", sells: 28},
            {id: "E4", level: 4, source: "quest", price: 0, materials: {essence: 4, fibre: 2}, power: 0, makes: "enchant", sells: 33},
        ],
    },
};

const PIECE_NAMES: Record<Slot, string[]> = {
    weapon: ["Short sword", "Short sword", "Iron sword", "Iron axe", "Longsword"],
    head: ["Leather cap", "Iron helmet"],
    body: ["Leather tunic", "Iron chestplate"],
    feet: ["Leather boots", "Iron boots"],
};

/** Name of a piece from its slot and power, such as "Iron sword". */
export function pieceName(slot: Slot, power: number) {
    const names = PIECE_NAMES[slot];
    return names[Math.min(power, names.length) - 1];
}

export const RUNE_NAMES: Record<string, string> = {E1: "Dull rune", E2: "Bright rune", E3: "Deep rune", E4: "Guild rune"};
export const MATERIAL_NAMES: Record<Material, string> = {iron: "iron", fibre: "fibre", essence: "essence"};
export const SLOT_NAMES: Record<Slot, string> = {weapon: "Weapon", head: "Head", body: "Body", feet: "Feet"};
