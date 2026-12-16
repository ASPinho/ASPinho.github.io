import {describe, expect, it} from "vitest";
import React from "react";
import {fireEvent, render, screen, within} from "@testing-library/react";
import {createMemoryRouter, RouterProvider} from "react-router-dom";
import Portfolio from "../routes/portfolio";
import GameSelection from "../routes/game-selection";
import ExplodingKittens from "../routes/exploding-kittens";

function renderAt(path: string) {
    const router = createMemoryRouter([
        {path: "/", element: <Portfolio/>},
        {path: "resume", element: <Portfolio/>},
        {path: "game-picker", element: <GameSelection/>},
        {path: "game-picker/ek", element: <ExplodingKittens/>},
    ], {initialEntries: [path]});
    render(<RouterProvider router={router}/>);
    return router;
}

describe("routes", () => {
    it("opens the game picker from its project card on the landing page", async () => {
        const router = renderAt("/");
        const card = screen.getByRole("heading", {name: "Game Picker"}).closest("article")!;
        fireEvent.click(within(card as HTMLElement).getByRole("link", {name: "Live"}));
        expect(await screen.findByText("Pick a game")).toBeInTheDocument();
        expect(router.state.location.pathname).toBe("/game-picker");
    });

    it("shows the landing page on /resume", () => {
        renderAt("/resume");
        expect(screen.getByRole("heading", {name: "> ls projects/"})).toBeInTheDocument();
    });

    it("opens the Exploding Kittens page from the game picker", async () => {
        const router = renderAt("/game-picker");
        fireEvent.click(screen.getByRole("button", {name: /^Exploding Kittens/}));
        expect(await screen.findByText("Setting up Kittens")).toBeInTheDocument();
        expect(router.state.location.pathname).toBe("/game-picker/ek");
    });

    it("does not navigate from a game that has no page yet", () => {
        const router = renderAt("/game-picker");
        const comingSoon = screen.getAllByText("Guide coming soon")[0].closest(".game-card")!;
        fireEvent.click(comingSoon);
        expect(router.state.location.pathname).toBe("/game-picker");
    });

    it("switches between the Exploding Kittens tabs", () => {
        renderAt("/game-picker/ek");
        expect(screen.getByText("Max Players / Symbol")).toBeInTheDocument();

        fireEvent.click(screen.getByText("Card Interactions"));
        expect(screen.queryByText("Max Players / Symbol")).not.toBeInTheDocument();

        const card = screen.getByText(/Tower of Power/);
        expect(screen.queryByText(/they keep the Tower of Power/)).not.toBeInTheDocument();
        fireEvent.click(card);
        expect(screen.getByText(/they keep the Tower of Power/)).toBeInTheDocument();
    });
});
