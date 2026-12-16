import {getGames} from "../scripts/games";
import {getProjects} from "../scripts/portfolio";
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

describe("portfolio projects", () => {
    it("link to absolute or https URLs", () => {
        for (const project of getProjects()) {
            for (const url of [project.liveUrl, project.repoUrl]) {
                if (url) expect(url.startsWith("/") || url.startsWith("https://")).toBe(true);
            }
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
