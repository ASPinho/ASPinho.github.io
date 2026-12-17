import {expect, test} from "vitest";
import {EMPTY_FILTERS, formatPlayerCounts, formatPlayers, GAME_TAGS, filterGames, getBggUrl, getGames, getUsedTags, pickRandomGame} from "./games";

const games = getGames();

test("no filters returns every game", () => {
    expect(filterGames(games, EMPTY_FILTERS)).toHaveLength(games.length);
});

test("player count keeps only games that support it", () => {
    const result = filterGames(games, {...EMPTY_FILTERS, players: 1});
    expect(result.length).toBeGreaterThan(0);
    result.forEach(g => expect(g.minPlayers).toBeLessThanOrEqual(1));
    expect(result.map(g => g.title)).toContain("Spirit Island");
});

test("max duration excludes longer games", () => {
    const result = filterGames(games, {...EMPTY_FILTERS, maxDuration: 15});
    result.forEach(g => expect(g.averageDuration).toBeLessThanOrEqual(15));
    expect(result.map(g => g.title)).toContain("Exploding Kittens");
});

test("tags match any selected tag", () => {
    const result = filterGames(games, {...EMPTY_FILTERS, tags: ["Cooperative", "Bluffing"]});
    result.forEach(g => expect(g.tags.some(x => x === "Cooperative" || x === "Bluffing")).toBe(true));
    expect(result.map(g => g.title)).toEqual(expect.arrayContaining(["Spirit Island", "Skull"]));
});

test("used tags follow GAME_TAGS order without duplicates", () => {
    const tags = getUsedTags(games);
    expect(new Set(tags).size).toBe(tags.length);
    expect(GAME_TAGS.filter(t => tags.includes(t))).toEqual(tags);
});

test("multiplayer games are either cooperative or competitive", () => {
    games.filter(g => g.maxPlayers > 1)
        .forEach(g => expect(g.tags.includes("Cooperative") || g.tags.includes("Competitive")).toBe(true));
});

test("routes are unique", () => {
    expect(new Set(games.map(g => g.route)).size).toBe(games.length);
});

test("party games support 5 or more players", () => {
    const party = games.filter(g => g.tags.includes("Party"));
    expect(party.length).toBeGreaterThan(0);
    party.forEach(g => expect(g.maxPlayers).toBeGreaterThanOrEqual(5));
});

test("player counts and best counts are formatted", () => {
    expect(formatPlayerCounts([4, 2, 3, 6])).toBe("2–4, 6");
    expect(formatPlayerCounts([2])).toBe("2");
    const base = games[0];
    expect(formatPlayers({...base, minPlayers: 1, maxPlayers: 4, bestPlayers: [2]})).toBe("1–4 players // Best: 2");
    expect(formatPlayers({...base, minPlayers: 2, maxPlayers: 2, bestPlayers: undefined})).toBe("2 players");
});

test("BGG link is built from the id", () => {
    const base = games[0];
    expect(getBggUrl({...base, bggId: 162886})).toBe("https://boardgamegeek.com/boardgame/162886");
    expect(getBggUrl({...base, bggId: undefined})).toBeNull();
});

test("pickRandomGame handles empty lists and avoids repeating", () => {
    expect(pickRandomGame([])).toBeNull();
    const [a, b] = games;
    for (let i = 0; i < 20; i++) {
        expect(pickRandomGame([a, b], a)).toBe(b);
    }
    expect(pickRandomGame([a], a)).toBe(a);
});
