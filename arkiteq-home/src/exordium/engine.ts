/**
 * Rules of the Exordium prototype, with no interface. The game is a plain object, so it can be saved as JSON,
 * and every function returns a new one. What you gain in a day only counts from the next day.
 */
import {
    CUBES_PER_DAY,
    DIFFICULTY,
    ENCHANT_POWER,
    GATHER,
    GRIND,
    LEVEL_XP,
    LOOT,
    MAIN_QUESTS_PER_DAY,
    Material,
    OPENS_AFTER,
    Prize,
    Profession,
    PROFESSION_XP,
    PROFESSIONS,
    Quest,
    Recipe,
    RESALE,
    Slot,
    STARTING_GOLD,
    Subzone,
    TRACK,
    TRAVEL_CUBES,
    ZONES,
} from "./values";

export const SLOTS: Slot[] = ["weapon", "head", "body", "feet"];
export const MATERIALS: Material[] = ["iron", "fibre", "essence"];
export type Difficulty = 0 | 1 | 2 | 3;
export const DIFFICULTY_NAMES = ["Hard", "Normal", "Easy", "Trivial"];

export type Action =
    | {type: "travel"; zone: number}
    | {type: "quest"; id: string}
    | {type: "grind" | "gather"; sub: string}
    | {type: "craft"; recipe: string; slot: Slot | null};

/** A piece in the bag. Crafted pieces remember their recipe, which sets what they sell for while unused. */
export interface Piece {
    slot: Slot;
    power: number;
    recipe?: string;
}

export type LootCard =
    | {kind: "junk" | "gold"; amount: number}
    | {kind: "material"; material: Material; amount: number}
    | {kind: "piece"; slot: Slot; power: number}
    | {kind: "rune"; recipe: string};

export interface ControlChange {
    sub: string;
    before: number;
    after: number;
    state: "held" | "lost" | "reopened" | "secure";
}

/** What the end of a day shows. Everything in it was already applied to the game. */
export interface DayReport {
    day: number;
    quests: string[];
    packs: {type: "grind" | "gather" | "craft"; cards: LootCard[]}[];
    opened: number[];
    step: "rewards" | "night";
    xp: {quest: number; grind: number; gather: number};
    gold: number;
    levelBefore: number;
    xpBefore: number;
    powerBefore: number;
    professionXp: number;
    professionLevelUp: boolean;
    control: ControlChange[];
    opens: ("gather" | "craft" | "zone" | "end")[];
}

export interface Game {
    version: 1;
    day: number;
    level: number;
    xp: number;
    gold: number;
    gear: Record<Slot, number>;
    enchants: Record<Slot, number>;
    bag: Piece[];
    runes: Record<string, number>;
    materials: Record<Material, number>;
    profession: Profession | null;
    professionLevel: number;
    professionXp: number;
    boughtRecipes: string[];
    done: string[];
    zone: number;
    zoneMax: number;
    track: Record<string, number>;
    lost: Record<string, boolean>;
    secure: string[];
    plan: Action[];
    seed: number;
    welcomed: boolean;
    report: DayReport | null;
}

const QUESTS = new Map<string, Quest & {zone: number; main: boolean}>();
const SUBZONES = new Map<string, Subzone & {zone: number}>();
ZONES.forEach((zone, index) => {
    zone.subzones.forEach(sub => SUBZONES.set(sub.id, {...sub, zone: index}));
    zone.main.forEach(quest => QUESTS.set(quest.id, {...quest, zone: index, main: true}));
    zone.side.forEach(quest => QUESTS.set(quest.id, {...quest, zone: index, main: false}));
});

export const getQuest = (id: string) => QUESTS.get(id)!;
export const getSubzone = (id: string) => SUBZONES.get(id)!;

export function newGame(seed: number): Game {
    return {
        version: 1,
        day: 1,
        level: 1,
        xp: 0,
        gold: STARTING_GOLD,
        gear: {weapon: 0, head: 0, body: 0, feet: 0},
        enchants: {weapon: 0, head: 0, body: 0, feet: 0},
        bag: [],
        runes: {},
        materials: {iron: 0, fibre: 0, essence: 0},
        profession: null,
        professionLevel: 1,
        professionXp: 0,
        boughtRecipes: [],
        done: [],
        zone: 0,
        zoneMax: 0,
        track: {},
        lost: {},
        secure: [],
        plan: [],
        seed,
        welcomed: false,
        report: null,
    };
}

// ------------------------------------------------------------------ what things are worth

export const xpForLevel = (level: number) => LEVEL_XP.first + (level - 1) * LEVEL_XP.step;
export const xpForProfession = (level: number) => PROFESSION_XP.first + (level - 1) * PROFESSION_XP.step;

export function getPower(game: Pick<Game, "level" | "gear" | "enchants">) {
    return SLOTS.reduce((sum, slot) => sum + game.gear[slot] + game.enchants[slot], game.level);
}

/** Compares the level of the content with yours: 0 Hard, 1 Normal, 2 Easy, 3 Trivial. */
export function getDifficulty(contentLevel: number, level: number): Difficulty {
    const gap = contentLevel - level;
    if (gap >= DIFFICULTY.hardFrom) return 0;
    if (gap >= DIFFICULTY.normalFrom) return 1;
    return gap >= DIFFICULTY.easyFrom ? 2 : 3;
}

const mainDone = (game: Game, zone: number) => ZONES[zone].main.filter(quest => game.done.includes(quest.id)).length;
export const hasGather = (game: Game) => mainDone(game, 1) >= OPENS_AFTER.gather;
export const hasCraft = (game: Game) => mainDone(game, 1) >= OPENS_AFTER.craft;
export const isFinished = (game: Game) => mainDone(game, ZONES.length - 1) === ZONES[ZONES.length - 1].main.length;

export const grindDifficulty = (game: Game, sub: string) => getDifficulty(getSubzone(sub).level, game.level);
export const questDifficulty = (game: Game, id: string) => getDifficulty(getQuest(id).level, game.level);

export function questCubes(game: Game, id: string) {
    return Math.max(1, getQuest(id).cubes + DIFFICULTY.effort[questDifficulty(game, id)]);
}

export function grindCubes(game: Game, sub: string) {
    return Math.max(1, GRIND.cubes + DIFFICULTY.effort[grindDifficulty(game, sub)]);
}

/** XP of a fight. The repetition counts every fight of the day, in any subzone. */
export function grindXp(game: Game, sub: string, repetition: number) {
    const base = GRIND.xp[Math.min(repetition, GRIND.xp.length - 1)];
    return Math.max(1, Math.floor(base * DIFFICULTY.grindXp[grindDifficulty(game, sub)]));
}

export function gatherAmount(game: Game, sub: string) {
    const extra = Math.floor(Math.max(0, game.level - getSubzone(sub).level) / GATHER.levelsPerExtra);
    return Math.min(GATHER.max, GATHER.amount + extra);
}

export function getRecipe(id: string): Recipe {
    return Object.values(PROFESSIONS).flatMap(profession => profession.recipes).find(recipe => recipe.id === id)!;
}

export const craftDifficulty = (game: Game, id: string) => getDifficulty(getRecipe(id).level, game.professionLevel);
export const craftCubes = (game: Game, id: string) => Math.max(1, DIFFICULTY.craftCubes[craftDifficulty(game, id)]);

/** Recipes you can use: the ones of your profession level, the ones you bought and the special one from a quest. */
export function knownRecipes(game: Game): Recipe[] {
    if (!game.profession || !hasCraft(game)) return [];
    const special = game.done.some(id => getQuest(id).prize === "recipe");
    return PROFESSIONS[game.profession].recipes.filter(recipe =>
        recipe.source === "level" ? recipe.level <= game.professionLevel
            : recipe.source === "quest" ? special
                : game.boughtRecipes.includes(recipe.id));
}

/** Lights of a subzone: full is safe, empty is lost. */
export const controlLights = (track: number) => TRACK.end - track;
export const MAX_LIGHTS = TRACK.end - TRACK.start;

// ------------------------------------------------------------------ planning the day

export type Refusal = "cubes" | "power" | "materials" | "closed";

export interface PlanStep {
    action: Action;
    cubes: number;
    xp: number;
}

export interface PlanSummary {
    steps: PlanStep[];
    cubesLeft: number;
    xp: number;
    /** Where you end the day. */
    zone: number;
    materials: Record<Material, number>;
    quests: string[];
    grinds: number;
    /** Kinds of action planned in each subzone, for the enemy track. */
    touched: Record<string, ("quest" | "grind" | "gather")[]>;
}

function emptySummary(game: Game): PlanSummary {
    return {
        steps: [], cubesLeft: CUBES_PER_DAY, xp: 0, zone: game.zone,
        materials: {...game.materials}, quests: [], grinds: 0, touched: {},
    };
}

/** Next main quest of a zone once today's planned quests are done, if the daily limit still allows one. */
export function nextMainQuest(game: Game, zone: number, today: string[] = []): Quest | null {
    if (zone > game.zoneMax) return null;
    const list = ZONES[zone].main;
    if (today.filter(id => getQuest(id).main && getQuest(id).zone === zone).length >= MAIN_QUESTS_PER_DAY) return null;
    return list.find(quest => !game.done.includes(quest.id) && !today.includes(quest.id)) ?? null;
}

function missingMaterials(recipe: Recipe, materials: Record<Material, number>) {
    return MATERIALS.some(material => materials[material] < (recipe.materials[material] ?? 0));
}

/** Adds an action to a summary, or says why it cannot be done. */
function applyAction(game: Game, plan: PlanSummary, action: Action): PlanSummary | Refusal {
    let cubes = 0;
    let xp = 0;
    const next = {...plan};
    const touch = (sub: string, kind: "quest" | "grind" | "gather") => {
        next.touched = {...plan.touched, [sub]: [...(plan.touched[sub] ?? []), kind]};
    };

    if (action.type === "travel") {
        if (action.zone < 0 || action.zone > game.zoneMax || action.zone === plan.zone) return "closed";
        cubes = TRAVEL_CUBES * Math.abs(action.zone - plan.zone);
        next.zone = action.zone;
    } else if (action.type === "quest") {
        const quest = getQuest(action.id);
        if (!quest || quest.zone !== plan.zone || game.done.includes(quest.id) || plan.quests.includes(quest.id)) return "closed";
        if (quest.main && nextMainQuest(game, quest.zone, plan.quests)?.id !== quest.id) return "closed";
        if (getPower(game) < quest.power) return "power";
        cubes = questCubes(game, quest.id);
        xp = quest.xp;
        next.quests = [...plan.quests, quest.id];
        touch(quest.sub, "quest");
    } else if (action.type === "craft") {
        const recipe = knownRecipes(game).find(known => known.id === action.recipe);
        if (!recipe) return "closed";
        if (recipe.makes === "enchant" ? action.slot !== null : !action.slot || !recipe.makes.includes(action.slot)) return "closed";
        if (missingMaterials(recipe, plan.materials)) return "materials";
        cubes = craftCubes(game, recipe.id);
        next.materials = {...plan.materials};
        for (const material of MATERIALS) next.materials[material] -= recipe.materials[material] ?? 0;
    } else {
        const sub = getSubzone(action.sub);
        if (!sub || sub.zone !== plan.zone) return "closed";
        if (action.type === "gather") {
            if (!hasGather(game) || !sub.material || game.lost[sub.id]) return "closed";
            cubes = GATHER.cubes;
            xp = GATHER.xp;
        } else {
            cubes = grindCubes(game, sub.id);
            xp = grindXp(game, sub.id, plan.grinds);
            next.grinds = plan.grinds + 1;
        }
        touch(sub.id, action.type);
    }

    if (cubes > plan.cubesLeft) return "cubes";
    next.cubesLeft = plan.cubesLeft - cubes;
    next.xp = plan.xp + xp;
    next.steps = [...plan.steps, {action, cubes, xp}];
    return next;
}

/** Goes through the plan in order. Actions that are no longer possible are left out. */
export function summarize(game: Game, plan: Action[] = game.plan): PlanSummary {
    return plan.reduce((summary, action) => {
        const result = applyAction(game, summary, action);
        return typeof result === "string" ? summary : result;
    }, emptySummary(game));
}

/** Why an action cannot be added to today's plan, or null when it can. */
export function whyNot(game: Game, action: Action): Refusal | null {
    const result = applyAction(game, summarize(game), action);
    return typeof result === "string" ? result : null;
}

const withPlan = (game: Game, plan: Action[]): Game => ({...game, plan: summarize(game, plan).steps.map(step => step.action)});

export function addAction(game: Game, action: Action): Game {
    return whyNot(game, action) ? game : {...game, plan: [...game.plan, action]};
}

/** Takes an action out of the plan, with any other that depended on it. */
export function removeAction(game: Game, index: number): Game {
    return withPlan(game, game.plan.filter((_, i) => i !== index));
}

/** Cancels the last trip of the day and everything planned after it. */
export function cancelTrip(game: Game): Game {
    const trip = game.plan.map(action => action.type).lastIndexOf("travel");
    return trip < 0 ? game : {...game, plan: game.plan.slice(0, trip)};
}

/** Where the enemy marker of a subzone goes tonight. */
export function nextTrack(game: Game, sub: string, touched: PlanSummary["touched"]) {
    const kinds = new Set(touched[sub] ?? []);
    let move = kinds.size ? [...kinds].reduce((sum, kind) => sum + TRACK[kind], 0) : TRACK.nothing;
    // In zones you left behind the enemy stops advancing.
    if (getSubzone(sub).zone < game.zoneMax) move = Math.min(move, 0);
    return Math.min(TRACK.end, Math.max(TRACK.start, game.track[sub] + move));
}

// ------------------------------------------------------------------ preparation, which costs no cubes

export interface Offer {
    slot: Slot;
    power: number;
    price: number;
}

/** Gear on sale in the zones you opened, at the lowest price for each piece. */
export function shopGear(game: Game): Offer[] {
    const offers: Offer[] = [];
    for (const zone of ZONES.slice(0, game.zoneMax + 1)) {
        for (const slot of SLOTS) {
            const item = zone.shop[slot];
            if (!item) continue;
            const known = offers.find(offer => offer.slot === slot && offer.power === item.power);
            if (known) known.price = Math.min(known.price, item.price);
            else offers.push({slot, ...item});
        }
    }
    return offers.sort((a, b) => SLOTS.indexOf(a.slot) - SLOTS.indexOf(b.slot) || a.power - b.power);
}

export function buyGear(game: Game, offer: Offer): Game {
    const real = shopGear(game).find(item => item.slot === offer.slot && item.power === offer.power);
    if (!real || real.price > game.gold) return game;
    return {...game, gold: game.gold - real.price, bag: [...game.bag, {slot: real.slot, power: real.power}]};
}

export function materialPrice(material: Material) {
    return ZONES.find(zone => zone.subzones.some(sub => sub.material === material))!.materialPrice;
}

export function buyMaterial(game: Game, material: Material): Game {
    const price = materialPrice(material);
    if (!hasGather(game) || price > game.gold) return game;
    return {...game, gold: game.gold - price, materials: {...game.materials, [material]: game.materials[material] + 1}};
}

/** Recipes your profession can still buy. */
export function shopRecipes(game: Game): Recipe[] {
    if (!game.profession || !hasCraft(game)) return [];
    return PROFESSIONS[game.profession].recipes.filter(recipe => recipe.source === "shop" && !game.boughtRecipes.includes(recipe.id));
}

export function buyRecipe(game: Game, id: string): Game {
    const recipe = shopRecipes(game).find(item => item.id === id);
    if (!recipe || recipe.price > game.gold) return game;
    return {...game, gold: game.gold - recipe.price, boughtRecipes: [...game.boughtRecipes, id]};
}

/** A crafted piece sells for the price of the recipe; the others for a share of the shop price. */
export function pieceValue(piece: Piece) {
    if (piece.recipe) return getRecipe(piece.recipe).sells;
    const offer = ZONES.map(zone => zone.shop[piece.slot]).find(item => item?.power === piece.power);
    return Math.max(1, Math.floor((offer?.price ?? RESALE.fallback * piece.power) * RESALE.share));
}

/** Wears a piece from the bag. The old one goes to the bag, without its enchant and as used gear. */
export function equip(game: Game, index: number): Game {
    const piece = game.bag[index];
    if (!piece) return game;
    const bag = game.bag.filter((_, i) => i !== index);
    if (game.gear[piece.slot]) bag.push({slot: piece.slot, power: game.gear[piece.slot]});
    const next = {
        ...game, bag,
        gear: {...game.gear, [piece.slot]: piece.power},
        enchants: {...game.enchants, [piece.slot]: 0},
    };
    return withPlan(next, next.plan);
}

export function sellPiece(game: Game, index: number): Game {
    const piece = game.bag[index];
    if (!piece) return game;
    return {...game, gold: game.gold + pieceValue(piece), bag: game.bag.filter((_, i) => i !== index)};
}

export function sellRune(game: Game, id: string): Game {
    if (!game.runes[id]) return game;
    return {...game, gold: game.gold + getRecipe(id).sells, runes: {...game.runes, [id]: game.runes[id] - 1}};
}

export function enchantablePieces(game: Game): Slot[] {
    return SLOTS.filter(slot => game.gear[slot] > 0 && game.enchants[slot] < ENCHANT_POWER);
}

export function useRune(game: Game, id: string, slot: Slot): Game {
    if (!game.runes[id] || !enchantablePieces(game).includes(slot)) return game;
    return {
        ...game,
        runes: {...game.runes, [id]: game.runes[id] - 1},
        enchants: {...game.enchants, [slot]: ENCHANT_POWER},
    };
}

export function chooseProfession(game: Game, profession: Profession): Game {
    return game.profession || !hasCraft(game) ? game : {...game, profession};
}

// ------------------------------------------------------------------ end of the day

/** Next number of a small seeded generator, so reloading the page never changes the loot. */
function random(seed: number): [value: number, seed: number] {
    const next = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(next ^ (next >>> 15), 1 | next);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return [((t ^ (t >>> 14)) >>> 0) / 4294967296, next];
}

/** One card of a Grind pack, from two numbers between 0 and 1. */
export function drawCard(subId: string, kind: number, pick: number): LootCard {
    const sub = getSubzone(subId);
    const zone = ZONES[sub.zone];
    const roll = kind * (LOOT.junk + LOOT.material + LOOT.gold + LOOT.gear);
    if (roll >= LOOT.junk + LOOT.material + LOOT.gold) {
        const slots = SLOTS.filter(slot => zone.shop[slot]);
        const slot = slots[Math.floor(pick * slots.length)];
        return {kind: "piece", slot, power: zone.shop[slot]!.power};
    }
    if (roll >= LOOT.junk + LOOT.material) return {kind: "gold", amount: zone.coins};
    if (roll >= LOOT.junk && sub.material) return {kind: "material", material: sub.material, amount: 1};
    return {kind: "junk", amount: zone.junkGold};
}

/** Plays the planned day and closes it. The new day is ready, with a report of what happened. */
export function endDay(game: Game, nextRandom?: () => number): Game {
    const plan = summarize(game);
    const next: Game = {
        ...game,
        materials: {...plan.materials},
        bag: [...game.bag],
        runes: {...game.runes},
        done: [...game.done, ...plan.quests],
        track: {...game.track},
        lost: {...game.lost},
        secure: [...game.secure],
        zone: plan.zone,
        plan: [],
        day: game.day + 1,
    };
    const roll = nextRandom ?? (() => {
        const [value, seed] = random(next.seed);
        next.seed = seed;
        return value;
    });
    const packs: Record<"grind" | "gather" | "craft", LootCard[]> = {grind: [], gather: [], craft: []};
    const xp = {quest: 0, grind: 0, gather: 0};
    let professionXp = 0;

    for (const {action, xp: gained} of plan.steps) {
        if (action.type === "quest") {
            const quest = getQuest(action.id);
            const prize: Prize = quest.prize;
            xp.quest += gained;
            next.gold += quest.gold;
            if (prize && prize !== "recipe") next.bag.push({...prize});
        } else if (action.type === "grind") {
            xp.grind += gained;
            const card = drawCard(action.sub, roll(), roll());
            if (card.kind === "junk" || card.kind === "gold") next.gold += card.amount;
            if (card.kind === "material") next.materials[card.material] += card.amount;
            if (card.kind === "piece") next.bag.push({slot: card.slot, power: card.power});
            packs.grind.push(card);
        } else if (action.type === "gather") {
            xp.gather += gained;
            const material = getSubzone(action.sub).material!;
            const amount = gatherAmount(game, action.sub);
            next.materials[material] += amount;
            packs.gather.push({kind: "material", material, amount});
        } else if (action.type === "craft") {
            const recipe = getRecipe(action.recipe);
            professionXp += DIFFICULTY.craftXp[craftDifficulty(game, recipe.id)];
            if (action.slot) {
                next.bag.push({slot: action.slot, power: recipe.power, recipe: recipe.id});
                packs.craft.push({kind: "piece", slot: action.slot, power: recipe.power});
            } else {
                next.runes[recipe.id] = (next.runes[recipe.id] ?? 0) + 1;
                packs.craft.push({kind: "rune", recipe: recipe.id});
            }
        }
    }

    next.xp += xp.quest + xp.grind + xp.gather;
    while (next.xp >= xpForLevel(next.level)) {
        next.xp -= xpForLevel(next.level);
        next.level += 1;
    }
    next.professionXp += professionXp;
    while (next.professionXp >= xpForProfession(next.professionLevel)) {
        next.professionXp -= xpForProfession(next.professionLevel);
        next.professionLevel += 1;
    }

    const control: ControlChange[] = [];
    for (const sub of Object.keys(game.track)) {
        if (game.secure.includes(sub)) continue;
        const before = game.track[sub];
        const zone = ZONES[getSubzone(sub).zone];
        if ([...zone.main, ...zone.side].every(quest => quest.sub !== sub || next.done.includes(quest.id))) {
            next.secure.push(sub);
            next.lost[sub] = false;
            control.push({sub, before, after: TRACK.start, state: "secure"});
            continue;
        }
        const after = nextTrack(game, sub, plan.touched);
        next.track[sub] = after;
        if (after >= TRACK.end) next.lost[sub] = true;
        else if (after <= TRACK.reopens) next.lost[sub] = false;
        control.push({sub, before, after, state: next.lost[sub] ? "lost" : game.lost[sub] ? "reopened" : "held"});
    }

    const opens: DayReport["opens"] = [];
    if (!hasGather(game) && hasGather(next)) opens.push("gather");
    if (!hasCraft(game) && hasCraft(next)) opens.push("craft");
    if (mainDone(next, next.zoneMax) === ZONES[next.zoneMax].main.length) {
        if (next.zoneMax + 1 < ZONES.length) {
            next.zoneMax += 1;
            opens.push("zone");
            if (ZONES[next.zoneMax].contested) {
                for (const sub of ZONES[next.zoneMax].subzones) {
                    next.track[sub.id] = TRACK.start;
                    next.lost[sub.id] = false;
                }
            }
        } else if (!isFinished(game)) {
            opens.push("end");
        }
    }

    next.report = {
        day: game.day,
        quests: plan.quests,
        packs: (["grind", "gather", "craft"] as const).filter(type => packs[type].length).map(type => ({type, cards: packs[type]})),
        opened: [],
        step: "rewards",
        xp,
        gold: next.gold - game.gold,
        levelBefore: game.level,
        xpBefore: game.xp,
        powerBefore: getPower(game),
        professionXp,
        professionLevelUp: next.professionLevel > game.professionLevel,
        control,
        opens,
    };
    return next;
}
