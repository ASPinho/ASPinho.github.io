import {describe, expect, it} from "vitest";
import {getGames} from "../scripts/games";
import {getProfile, getProjects} from "../scripts/portfolio";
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
    const appRoutes = ["/", "/resume", "/game-picker", "/game-picker/ek", "/ffg"];

    it("only links projects to pages that exist in the app", () => {
        for (const project of getProjects()) {
            if (project.liveUrl?.startsWith("/")) {
                expect(appRoutes).toContain(project.liveUrl);
            }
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
