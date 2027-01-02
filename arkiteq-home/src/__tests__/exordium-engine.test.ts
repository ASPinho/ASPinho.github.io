import {describe, expect, it} from "vitest";
import {
    Action,
    addAction,
    buyGear,
    cancelTrip,
    chooseProfession,
    endDay,
    equip,
    Game,
    getDifficulty,
    getPower,
    grindXp,
    hasCraft,
    hasGather,
    knownRecipes,
    newGame,
    pieceValue,
    questCubes,
    removeAction,
    sellPiece,
    summarize,
    useRune,
    whyNot,
} from "../exordium/engine";
import {ZONES} from "../exordium/values";

/** Two numbers per loot card: the first picks the kind of card, the second the piece. */
const junk = () => 0;
const plan = (game: Game, ...actions: Action[]) => actions.reduce(addAction, game);
const quest = (id: string): Action => ({type: "quest", id});
const grind = (sub: string): Action => ({type: "grind", sub});
const gather = (sub: string): Action => ({type: "gather", sub});

const ZONE_1 = [...ZONES[0].main, ...ZONES[0].side].map(item => item.id);
/** A game that already reached zone 2, with the first main quests done. */
function inZone2(mainQuests = 2, changes: Partial<Game> = {}): Game {
    return {
        ...newGame(1), level: 7, zone: 1, zoneMax: 1, welcomed: true,
        done: [...ZONE_1, ...ZONES[1].main.slice(0, mainQuests).map(item => item.id)],
        track: {mine: 2, forest: 2, lake: 2}, lost: {mine: false, forest: false, lake: false}, ...changes,
    };
}

describe("Exordium: planning the day", () => {
    it("spends cubes and never plans more than the day has", () => {
        const game = plan(newGame(1), ...Array.from({length: 9}, () => grind("meadow")));
        expect(game.plan).toHaveLength(6);
        expect(summarize(game).cubesLeft).toBe(0);
        expect(whyNot(game, grind("meadow"))).toBe("cubes");
    });

    it("pays less XP for each fight of the same day, and starts again the next day", () => {
        const game = {...newGame(1), level: 2};
        expect([0, 1, 2, 3, 4, 5].map(n => grindXp(game, "meadow", n))).toEqual([10, 8, 6, 4, 2, 2]);
        const next = {...endDay(plan(newGame(1), grind("meadow"), grind("meadow")), junk), report: null};
        expect(summarize(plan(next, grind("meadow"))).steps[0].xp).toBe(10);
    });

    it("compares levels for the difficulty, which changes the cubes", () => {
        expect([2, 1, -1, -2, -3, -4].map(gap => getDifficulty(10 + gap, 10))).toEqual([0, 1, 1, 2, 2, 3]);
        expect(questCubes({...newGame(1), level: 1}, "1P3")).toBe(10);
        expect(questCubes({...newGame(1), level: 9}, "1P1")).toBe(2);
    });

    it("asks for power on quests, and takes main quests in order, two a day", () => {
        expect(whyNot(newGame(1), quest("1P2"))).toBe("closed");
        expect(whyNot(plan(newGame(1), quest("1P1")), quest("1P2"))).toBe("power");
        const strong = {...newGame(1), level: 4};
        const game = plan(strong, quest("1P1"), quest("1P2"));
        expect(game.plan).toHaveLength(2);
        expect(whyNot(game, quest("1P3"))).toBe("closed");
        expect(removeAction(game, 0).plan).toEqual([]);
    });

    it("charges trips between zones and clears what you planned there if you cancel", () => {
        const game = plan(inZone2(), gather("mine"), {type: "travel", zone: 0}, grind("meadow"));
        expect(summarize(game).zone).toBe(0);
        expect(whyNot(game, gather("mine"))).toBe("closed");
        expect(cancelTrip(game).plan).toEqual([gather("mine")]);
        expect(endDay(game, junk).zone).toBe(0);
        expect(whyNot(newGame(1), {type: "travel", zone: 1})).toBe("closed");
    });
});

describe("Exordium: end of the day", () => {
    it("gives quest rewards, levels up and keeps them for the next day", () => {
        const game = {...newGame(1), level: 2, xp: 40, done: ["1P1"]};
        const next = endDay(plan(game, quest("1P2")), junk);
        expect(next).toMatchObject({day: 2, level: 3, xp: 15, gold: 8, plan: [], bag: [{slot: "body", power: 1}]});
        expect(next.report).toMatchObject({day: 1, quests: ["1P2"], packs: [], levelBefore: 2, powerBefore: 2});
    });

    it("draws one loot card per fight", () => {
        const rolls = [0, 0, 0.9, 0, 0.99, 0];
        const game = plan(newGame(1), grind("meadow"), grind("meadow"), grind("meadow"));
        const next = endDay(game, () => rolls.shift()!);
        expect(next.report!.packs).toEqual([{type: "grind", cards: [
            {kind: "junk", amount: 1}, {kind: "gold", amount: 3}, {kind: "piece", slot: "weapon", power: 2},
        ]}]);
        expect(next.gold).toBe(4);
        expect(next.bag).toEqual([{slot: "weapon", power: 2}]);
    });

    it("draws the same loot if the same day is played again", () => {
        const game = plan(newGame(42), grind("meadow"), grind("meadow"), grind("meadow"));
        expect(endDay(game)).toEqual(endDay(game));
    });

    it("opens zone 2 with the last main quest, with its subzones safe", () => {
        const game = {...newGame(1), level: 5, done: ["1P1", "1P2", "1P3"]};
        const next = endDay(plan(game, quest("1P4")), junk);
        expect(next).toMatchObject({zoneMax: 1, zone: 0, track: {mine: 1, forest: 1, lake: 1}});
        expect(next.report!.opens).toEqual(["zone"]);
        expect(hasGather(next)).toBe(false);
    });

    it("moves the enemy once per kind of action in each subzone", () => {
        const start = inZone2(2, {track: {mine: 4, forest: 3, lake: 2}, level: 9});
        const next = endDay(plan(start, grind("mine"), grind("mine"), quest("2S1"), gather("forest")), junk);
        expect(next.track).toEqual({mine: 1, forest: 3, lake: 3});
    });

    it("closes Gather in a lost subzone and opens it again halfway", () => {
        const lost = {...endDay(inZone2(2, {track: {mine: 4, forest: 1, lake: 1}}), junk), report: null};
        expect(lost.lost.mine).toBe(true);
        expect(whyNot(lost, gather("mine"))).toBe("closed");
        expect(whyNot(lost, grind("mine"))).toBeNull();
        const fourth = {...endDay(plan(lost, grind("mine")), junk), report: null};
        expect([fourth.track.mine, fourth.lost.mine]).toEqual([4, true]);
        const third = endDay(plan(fourth, grind("mine")), junk);
        expect([third.track.mine, third.lost.mine]).toEqual([3, false]);
        expect(third.report!.control[0].state).toBe("reopened");
    });

    it("leaves a subzone safe for good once all its quests are done", () => {
        const mine = [...ZONES[1].main, ...ZONES[1].side].filter(item => item.sub === "mine").map(item => item.id);
        const game = inZone2(5, {level: 12, track: {mine: 4, forest: 1, lake: 1}});
        const next = endDay(plan({...game, done: [...new Set([...game.done, ...mine.filter(id => id !== "2S7")])]}, quest("2S7")), junk);
        expect(next.secure).toEqual(["mine"]);
        expect(next.lost.mine).toBe(false);
    });
});

describe("Exordium: gear and professions", () => {
    it("wears what you buy, sells used gear for less and drops quests you no longer have power for", () => {
        const rich = buyGear({...newGame(1), gold: 40}, {slot: "weapon", power: 2, price: 40});
        expect(rich).toMatchObject({gold: 0, bag: [{slot: "weapon", power: 2}]});
        const armed = equip(rich, 0);
        expect(getPower(armed)).toBe(3);
        expect(pieceValue({slot: "weapon", power: 2})).toBe(6);
        const planned = plan({...armed, done: ["1P1"], bag: [{slot: "weapon", power: 1}]}, quest("1P2"), quest("1P3"));
        expect(planned.plan).toHaveLength(2);
        expect(equip(planned, 0).plan).toEqual([quest("1P2")]);
        expect(sellPiece(rich, 0).gold).toBe(6);
    });

    it("opens Gather and then Craft with the main quests of zone 2", () => {
        expect([hasGather(inZone2(0)), hasGather(inZone2(1)), hasCraft(inZone2(1)), hasCraft(inZone2(2))]).toEqual([false, true, false, true]);
        expect(chooseProfession(inZone2(1), "Armorsmith").profession).toBeNull();
    });

    it("crafts with materials you already have, for use the next day", () => {
        const smith = chooseProfession(inZone2(2, {materials: {iron: 4, fibre: 2, essence: 0}}), "Weaponsmith");
        const craft: Action = {type: "craft", recipe: "W1", slot: "weapon"};
        const game = plan(smith, craft, gather("mine"));
        expect(whyNot(game, craft)).toBe("materials");
        const next = endDay(game, junk);
        expect(next.materials).toEqual({iron: 4, fibre: 1, essence: 0});
        expect(next.bag).toEqual([{slot: "weapon", power: 3, recipe: "W1"}]);
        expect(pieceValue(next.bag[0])).toBe(22);
        expect(next.professionXp).toBe(4);
    });

    it("adds a rune to one piece, lost when the piece changes", () => {
        const game = inZone2(2, {profession: "Enchanting", gear: {weapon: 2, head: 0, body: 0, feet: 0}, runes: {E1: 2}, bag: [{slot: "weapon", power: 3}]});
        const enchanted = useRune(game, "E1", "weapon");
        expect(getPower(enchanted)).toBe(getPower(game) + 1);
        expect(useRune(enchanted, "E1", "weapon")).toBe(enchanted);
        expect(equip(enchanted, 0).enchants.weapon).toBe(0);
    });

    it("learns recipes by level, from the shop and from a quest", () => {
        const game = inZone2(2, {profession: "Armorsmith", professionLevel: 2});
        expect(knownRecipes(game).map(recipe => recipe.id)).toEqual(["A1", "A2"]);
        expect(knownRecipes({...game, boughtRecipes: ["A3"], done: [...game.done, "2S6"]})).toHaveLength(4);
    });
});
