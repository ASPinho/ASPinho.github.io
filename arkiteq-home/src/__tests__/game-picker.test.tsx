import {describe, expect, it} from "vitest";
import React from "react";
import {fireEvent, render, screen, within} from "@testing-library/react";
import {MemoryRouter} from "react-router";
import GamePicker from "../routes/game-picker";
import {
    DEFAULT_PICKER_FILTERS,
    formatGameMode,
    Game,
    getLitLeds,
    getWeightBand,
    getMatchScore,
    pickGames,
} from "../scripts/games";

const game = (title: string, tags: Game["tags"], extra: Partial<Game> = {}): Game => ({
    title, tags, averageDuration: 60, minPlayers: 1, maxPlayers: 4, route: title, ...extra,
});

describe("pickGames", () => {
    const games = [
        game("Zeta", ["Cooperative", "Card Game"]),
        game("Alpha", ["Competitive", "Card Game", "Deduction"]),
        game("Beta", ["Cooperative", "Competitive", "Deduction"]),
        game("Gamma", []),
    ];

    it("keeps every game in Both mode, sorted alphabetically when nothing is chosen", () => {
        expect(pickGames(games, DEFAULT_PICKER_FILTERS).map(g => g.title)).toEqual(["Alpha", "Beta", "Gamma", "Zeta"]);
    });

    it("filters by mode, keeping games that are both coop and competitive", () => {
        expect(pickGames(games, {...DEFAULT_PICKER_FILTERS, mode: "coop"}).map(g => g.title)).toEqual(["Beta", "Zeta"]);
        expect(pickGames(games, {...DEFAULT_PICKER_FILTERS, mode: "comp"}).map(g => g.title)).toEqual(["Alpha", "Beta"]);
    });

    it("keeps only games with every chosen tag", () => {
        const filters = {...DEFAULT_PICKER_FILTERS, tags: ["Card Game", "Deduction"] as Game["tags"]};
        expect(pickGames(games, filters).map(g => g.title)).toEqual(["Alpha"]);
        const one = {...DEFAULT_PICKER_FILTERS, tags: ["Deduction"] as Game["tags"]};
        expect(pickGames(games, one).map(g => g.title)).toEqual(["Alpha", "Beta"]);
    });

    it("puts BGG Best player counts first", () => {
        const best = [game("B", [], {bestPlayers: [2]}), game("A", [])];
        expect(pickGames(best, {...DEFAULT_PICKER_FILTERS, players: 2}).map(g => g.title)).toEqual(["B", "A"]);
    });

    it("scores a BGG Best player count", () => {
        const best = game("Best", [], {bestPlayers: [3]});
        expect(getMatchScore(best, {...DEFAULT_PICKER_FILTERS, players: 3})).toBe(1);
        expect(getMatchScore(best, {...DEFAULT_PICKER_FILTERS, players: 2})).toBe(0);
    });
});

describe("picker display helpers", () => {
    it("names the game's own mode", () => {
        expect(formatGameMode(game("A", ["Cooperative", "Competitive"]))).toBe("Coop / Comp");
        expect(formatGameMode(game("B", ["Cooperative"]))).toBe("Coop");
        expect(formatGameMode(game("C", ["Competitive"]))).toBe("Comp");
        expect(formatGameMode(game("D", []))).toBe("");
    });

    it("lights LEDs by position in the results", () => {
        expect(getLitLeds(0, 0, 15)).toBe(0);
        expect(getLitLeds(1, 63, 15)).toBe(1);
        expect(getLitLeds(4, 9, 15)).toBe(7);
        expect(getLitLeds(9, 9, 15)).toBe(15);
    });
});

describe("Game Picker page", () => {
    const renderPicker = () => render(<MemoryRouter><GamePicker/></MemoryRouter>);

    const shiftIntoGear = () => {
        const mode = screen.getByRole("radiogroup", {name: "Mode"});
        fireEvent.click(within(mode).getByRole("radio", {name: "Comp"}));
    };

    it("starts in neutral, with nothing to browse", () => {
        renderPicker();
        expect(screen.getByText("N")).toBeInTheDocument();
        expect(screen.getByText("N")).toBeInTheDocument();
        expect(screen.getByRole("button", {name: "Next game"})).toBeDisabled();
        expect(screen.getByRole("button", {name: "Reset all settings"})).toBeDisabled();
    });

    it("resets every setting back to neutral", () => {
        renderPicker();
        shiftIntoGear();
        fireEvent.click(screen.getByRole("button", {name: "Deduction"}));
        fireEvent.click(screen.getByRole("button", {name: "Reset all settings"}));
        expect(screen.getByText("N")).toBeInTheDocument();
        expect(screen.getByRole("button", {name: "Deduction"})).toHaveAttribute("aria-pressed", "false");
    });

    it("shows one game at a time and browses with the paddles", () => {
        renderPicker();
        shiftIntoGear();
        expect(screen.getByText(/^Match 1 \/ \d+$/)).toBeInTheDocument();
        expect(screen.getByRole("button", {name: "Previous game"})).toBeDisabled();
        fireEvent.click(screen.getByRole("button", {name: "Next game"}));
        expect(screen.getByText(/^Match 2 \/ \d+$/)).toBeInTheDocument();
    });

    it("always has exactly one mode selected", () => {
        renderPicker();
        const mode = screen.getByRole("radiogroup", {name: "Mode"});
        fireEvent.click(within(mode).getByRole("radio", {name: "Coop"}));
        expect(within(mode).getAllByRole("radio").filter(r => r.getAttribute("aria-checked") === "true")).toHaveLength(1);
        expect(within(mode).getByRole("radio", {name: "Coop"})).toHaveAttribute("aria-checked", "true");
    });

    it("narrows the results with the dials and returns to the first match", () => {
        renderPicker();
        shiftIntoGear();
        const total = () => Number(screen.getByText(/^Match \d+ \/ \d+$/).textContent!.split("/ ")[1]);
        const before = total();
        fireEvent.click(screen.getByRole("button", {name: "Next game"}));
        const duration = screen.getByRole("radiogroup", {name: "Avg minutes"});
        fireEvent.click(within(duration).getByRole("radio", {name: "≤30"}));
        expect(total()).toBeLessThan(before);
        expect(screen.getByText(/^Match 1 \//)).toBeInTheDocument();
    });

    it("toggles tag buttons", () => {
        renderPicker();
        const button = screen.getByRole("button", {name: "Deduction"});
        fireEvent.click(button);
        expect(button).toHaveAttribute("aria-pressed", "true");
    });
});

describe("Game Picker dragging", () => {
    it("moves the lever to the position under the pointer", () => {
        render(<MemoryRouter><GamePicker/></MemoryRouter>);
        const track = screen.getByRole("radiogroup", {name: "Mode"});
        track.getBoundingClientRect = () => ({left: 0, top: 0, width: 300, height: 40, right: 300, bottom: 40, x: 0, y: 0, toJSON: () => ({})});
        fireEvent.pointerDown(track, {clientX: 290, clientY: 20, pointerId: 1});
        expect(within(track).getByRole("radio", {name: "Comp"})).toHaveAttribute("aria-checked", "true");
        fireEvent.pointerMove(track, {clientX: 10, clientY: 20, pointerId: 1});
        expect(within(track).getByRole("radio", {name: "Coop"})).toHaveAttribute("aria-checked", "true");
    });
});

describe("Game Picker incompatible tags", () => {
    it("disables tags that would leave no games, and keeps the chosen ones usable", async () => {
        const {render, screen} = await import("@testing-library/react");
        const {MemoryRouter} = await import("react-router");
        const {default: GamePickerPage} = await import("../routes/game-picker");
        render(<MemoryRouter><GamePickerPage/></MemoryRouter>);
        screen.getByRole("button", {name: "Pandemic"}).click();
        await screen.findByText(/Match 1 \//i);
        expect(screen.getByRole("button", {name: "Pandemic"})).toBeEnabled();
        const disabled = screen.getAllByRole("button", {pressed: false}).filter(b => b.classList.contains("picker-lit") && (b as HTMLButtonElement).disabled);
        expect(disabled.length).toBeGreaterThan(0);
    });
});

describe("Game Picker incompatible dial positions", () => {
    it("greys out dial positions that would leave no games, never the current one", async () => {
        const {render, screen} = await import("@testing-library/react");
        const {MemoryRouter} = await import("react-router");
        const {default: GamePickerPage} = await import("../routes/game-picker");
        render(<MemoryRouter><GamePickerPage/></MemoryRouter>);
        screen.getByRole("button", {name: "Pandemic"}).click();
        await screen.findByText(/Match 1 \//i);
        const players = screen.getByRole("radiogroup", {name: "Players"});
        const radios = Array.from(players.querySelectorAll<HTMLButtonElement>("[role=radio]"));
        expect(radios.some(r => r.disabled)).toBe(true);
        expect(radios.find(r => r.getAttribute("aria-checked") === "true")!.disabled).toBe(false);
    });
});

describe("matchesWeight", () => {
    it("places games in BGG weight bands and leaves unknown weights out of any band", async () => {
        const {matchesWeight} = await import("../scripts/games");
        const game = (weight?: number) => ({title: "X", tags: [], averageDuration: 30, minPlayers: 1, maxPlayers: 4, route: "x", weight});
        expect(matchesWeight(game(1.5), "light")).toBe(true);
        expect(matchesWeight(game(2), "medium")).toBe(true);
        expect(matchesWeight(game(2.99), "heavy")).toBe(false);
        expect(matchesWeight(game(3), "heavy")).toBe(true);
        expect(matchesWeight(game(), "light")).toBe(false);
        expect(matchesWeight(game(), "any")).toBe(true);
    });
});

describe("getWeightBand", () => {
    it("maps BGG weight to the picker bands", () => {
        const base = game("x", []);
        expect(getWeightBand({ ...base, weight: 1.6 })).toBe("light");
        expect(getWeightBand({ ...base, weight: 2 })).toBe("medium");
        expect(getWeightBand({ ...base, weight: 3 })).toBe("heavy");
        expect(getWeightBand(base)).toBeUndefined();
    });
});

describe("Legacy games", () => {
    it("never appear in the picker", () => {
        const games = [game("Plain", ["Campaign"]), game("Pandemic Legacy", ["Campaign", "Legacy"])];
        const picked = pickGames(games, {...DEFAULT_PICKER_FILTERS, tags: ["Campaign"]}).map(g => g.title);
        expect(picked).toEqual(["Plain"]);
    });
});

describe("Game Picker button zone", () => {
    it("has RANDOM, which jumps to another match, and RESET back to neutral", () => {
        render(<MemoryRouter><GamePicker/></MemoryRouter>);
        fireEvent.click(screen.getByRole("button", {name: "Card Game"}));
        const random = screen.getByRole("button", {name: "Jump to a random match"});
        expect(random).not.toBeDisabled();
        fireEvent.click(random);
        expect(screen.queryByText(/^Match 1 \//)).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", {name: "Reset all settings"}));
        expect(screen.getByRole("button", {name: "Jump to a random match"})).toBeDisabled();
        expect(screen.getByRole("button", {name: "Not in use yet"})).toBeDisabled();
    });
});
