import {expect, test} from "vitest";
import {EMPTY_FILTERS, filterGames, getAllGenres, getGames, pickRandomGame} from "./games";

const games = getGames();

test("no filters returns every game", () => {
    expect(filterGames(games, EMPTY_FILTERS)).toHaveLength(games.length);
});

test("player count keeps only games that support it", () => {
    const result = filterGames(games, {...EMPTY_FILTERS, players: 1});
    expect(result.length).toBeGreaterThan(0);
    result.forEach(g => expect(g.minPlayers).toBeLessThanOrEqual(1));
    expect(result.map(g => g.title)).toContain("DorfRomantik");
});

test("max duration excludes longer games", () => {
    const result = filterGames(games, {...EMPTY_FILTERS, maxDuration: 15});
    result.forEach(g => expect(g.averageDuration).toBeLessThanOrEqual(15));
    expect(result.map(g => g.title)).toContain("Exploding Kittens");
});

test("genres match any selected genre", () => {
    const result = filterGames(games, {...EMPTY_FILTERS, genres: ["Racing", "Economic"]});
    result.forEach(g => expect(g.genres.some(x => x === "Racing" || x === "Economic")).toBe(true));
    expect(result.map(g => g.title)).toEqual(expect.arrayContaining(["Downforce", "Splendor"]));
});

test("genres are unique and sorted", () => {
    const genres = getAllGenres(games);
    expect(new Set(genres).size).toBe(genres.length);
    expect([...genres].sort()).toEqual(genres);
});

test("pickRandomGame handles empty lists and avoids repeating", () => {
    expect(pickRandomGame([])).toBeNull();
    const [a, b] = games;
    for (let i = 0; i < 20; i++) {
        expect(pickRandomGame([a, b], a)).toBe(b);
    }
    expect(pickRandomGame([a], a)).toBe(a);
});
