import {describe, expect, it} from "vitest";
import {EMPTY_FILTERS, filterGamesInclusive, Game, getGames} from "../scripts/games";
import {getApps, getProfile} from "../scripts/portfolio";
import {getKittensTabs} from "../scripts/kittens";

describe("game library data", () => {
    const games = getGames();

    it("is not empty", () => {
        expect(games.length).toBeGreaterThan(0);
    });

    it("gives every game a unique route", () => {
        const routes = games.map(game => game.route);
        expect(new Set(routes).size).toBe(routes.length);
    });

    it("has a sensible player range and duration for every game", () => {
        for (const game of games) {
            expect(game.minPlayers).toBeGreaterThanOrEqual(1);
            expect(game.maxPlayers).toBeGreaterThanOrEqual(game.minPlayers);
            expect(game.averageDuration).toBeGreaterThan(0);
        }
    });
});

describe("portfolio data", () => {
    const appRoutes = ["/", "/resume", "/game-library", "/game-picker", "/ffg"];

    it("only links apps to pages that exist in the app", () => {
        for (const app of getApps()) {
            expect(appRoutes).toContain(app.url);
        }
    });

    it("gives every profile link a label and a URL", () => {
        for (const link of getProfile().links) {
            expect(link.label).not.toBe("");
            expect(link.url).not.toBe("");
        }
    });
});

describe("Exploding Kittens tabs", () => {
    it("numbers tabs from 1 in order", () => {
        const tabs = getKittensTabs();
        expect(tabs.map(tab => tab.id)).toEqual(tabs.map((_, index) => index + 1));
        expect(tabs[0].label).toBe("Setup");
    });
});

describe("filterGamesInclusive", () => {
    const games = [
        {title: "Alpha", tags: ["Party"], averageDuration: 20, minPlayers: 4, maxPlayers: 8, route: "a"},
        {title: "Beta", tags: ["Campaign"], averageDuration: 120, minPlayers: 1, maxPlayers: 2, route: "b"},
        {title: "Gamma", tags: ["Deduction"], averageDuration: 90, minPlayers: 3, maxPlayers: 5, route: "c"},
    ] as Game[];

    it("shows every game when nothing is filled in", () => {
        expect(filterGamesInclusive(games, EMPTY_FILTERS)).toHaveLength(3);
    });

    it("adds the games of each filled-in field instead of narrowing", () => {
        const found = filterGamesInclusive(games, {...EMPTY_FILTERS, query: "beta", maxDuration: 30, tags: ["Deduction"]});
        expect(found.map(g => g.title)).toEqual(["Alpha", "Beta", "Gamma"]);
        expect(filterGamesInclusive(games, {...EMPTY_FILTERS, players: 2}).map(g => g.title)).toEqual(["Beta"]);
    });
});
