import {describe, expect, it} from "vitest";
import React from "react";
import {fireEvent, render, screen} from "@testing-library/react";
import {createMemoryRouter, MemoryRouter, Navigate, RouterProvider} from "react-router";
import Portfolio from "../routes/portfolio";
import GameLibrary from "../routes/game-library";
import ExplodingKittens from "../routes/exploding-kittens";

function renderAt(path: string) {
    const router = createMemoryRouter([
        {path: "/", element: <Portfolio/>},
        {path: "resume", element: <Portfolio/>},
        {path: "game-library", element: <GameLibrary/>},
        {path: "game-picker", element: <Navigate to="/game-library" replace/>},
    ], {initialEntries: [path]});
    render(<RouterProvider router={router}/>);
    return router;
}

describe("routes", () => {
    it("opens the game library from the app list on the home page", async () => {
        const router = renderAt("/");
        fireEvent.click(screen.getByRole("link", {name: /Game Library/}));
        expect(await screen.findByLabelText("Game filters")).toBeInTheDocument();
        expect(router.state.location.pathname).toBe("/game-library");
    });

    it("redirects the old game picker address to the game library", async () => {
        const router = renderAt("/game-picker");
        expect(await screen.findByLabelText("Game filters")).toBeInTheDocument();
        expect(router.state.location.pathname).toBe("/game-library");
    });

    it("shows the landing page on /resume", () => {
        renderAt("/resume");
        expect(screen.getByRole("heading", {name: "Apps"})).toBeInTheDocument();
    });

    it("no longer links to the Exploding Kittens helper", () => {
        renderAt("/");
        expect(screen.queryByText(/Exploding Kittens/)).not.toBeInTheDocument();
    });

    it("does not navigate from a game that has no page", () => {
        const router = renderAt("/game-library");
        expect(screen.queryByText(/coming soon/i)).not.toBeInTheDocument();
        const card = screen.getByText("Spirit Island").closest(".game-card")!;
        fireEvent.click(card);
        expect(router.state.location.pathname).toBe("/game-library");
    });

    // The Exploding Kittens page is unrouted but kept as a component reference.
    it("switches between the Exploding Kittens tabs", () => {
        render(<MemoryRouter><ExplodingKittens/></MemoryRouter>);
        expect(screen.getByText("Max Players / Symbol")).toBeInTheDocument();

        fireEvent.click(screen.getByText("Card Interactions"));
        expect(screen.queryByText("Max Players / Symbol")).not.toBeInTheDocument();

        const card = screen.getByText(/Tower of Power/);
        expect(screen.queryByText(/they keep the Tower of Power/)).not.toBeInTheDocument();
        fireEvent.click(card);
        expect(screen.getByText(/they keep the Tower of Power/)).toBeInTheDocument();
    });
});
