import {describe, expect, it} from "vitest";
import React from "react";
import {fireEvent, render, screen} from "@testing-library/react";
import {createMemoryRouter, RouterProvider} from "react-router-dom";
import HomePage from "../routes/home-page";
import GameSelection from "../routes/game-selection";
import ExplodingKittens from "../routes/exploding-kittens";

function renderAt(path: string) {
    const router = createMemoryRouter([
        {path: "/", element: <HomePage/>},
        {path: "game-picker", element: <GameSelection/>},
        {path: "game-picker/ek", element: <ExplodingKittens/>},
    ], {initialEntries: [path]});
    render(<RouterProvider router={router}/>);
    return router;
}

describe("routes", () => {
    it("navigates from the home page to the game picker", async () => {
        const router = renderAt("/");
        fireEvent.click(screen.getByText("GamePicker"));
        expect(await screen.findByText("Pick a game")).toBeInTheDocument();
        expect(router.state.location.pathname).toBe("/game-picker");
    });

    it("opens the Exploding Kittens page from the game picker", async () => {
        const router = renderAt("/game-picker");
        fireEvent.click(screen.getByText("Exploding Kittens"));
        expect(await screen.findByText("Setting up Kittens")).toBeInTheDocument();
        expect(router.state.location.pathname).toBe("/game-picker/ek");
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
