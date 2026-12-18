import {describe, expect, it} from "vitest";
import React from "react";
import {fireEvent, render, screen} from "@testing-library/react";
import {createMemoryRouter, MemoryRouter, RouterProvider} from "react-router";
import Portfolio from "../routes/portfolio";
import GameLibrary from "../routes/game-library";
import ExplodingKittens from "../routes/exploding-kittens";

function renderAt(path: string) {
    const router = createMemoryRouter([
        {path: "/", element: <Portfolio/>},
        {path: "resume", element: <Portfolio/>},
        {path: "game-library", element: <GameLibrary/>},
    ], {initialEntries: [path]});
    render(<RouterProvider router={router}/>);
    return router;
}

describe("routes", () => {
    it("opens the game library from the app list on the home page", async () => {
        const router = renderAt("/");
        fireEvent.click(screen.getByRole("link", {name: /Game Library/}));
        expect(await screen.findByLabelText("Games")).toBeInTheDocument();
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

    it("opens a book with the game's details from its spine", () => {
        const router = renderAt("/game-library");
        fireEvent.click(screen.getByRole("button", {name: "Spirit Island"}));
        const book = screen.getByRole("dialog", {name: "Spirit Island"});
        expect(book).toHaveTextContent("Players");
        expect(book).toHaveTextContent("~120 min");
        fireEvent.keyDown(document, {key: "Escape"});
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(router.state.location.pathname).toBe("/game-library");
    });

    it("finds games by title on the request slip", () => {
        renderAt("/game-library");
        fireEvent.click(screen.getByRole("button", {name: "Find a game"}));
        fireEvent.change(screen.getByRole("searchbox"), {target: {value: "frost"}});
        expect(screen.getByLabelText("Games").querySelectorAll(".library-spine")).toHaveLength(1);
        expect(screen.getByRole("dialog")).toHaveTextContent("1 game");
    });

    it("greys out request slip choices that would leave no games", () => {
        renderAt("/game-library");
        fireEvent.click(screen.getByRole("button", {name: "Find a game"}));
        fireEvent.change(screen.getByRole("searchbox"), {target: {value: "frosthaven"}});
        expect(screen.getByRole("checkbox", {name: "Party"})).toBeDisabled();
        expect(screen.getByRole("checkbox", {name: "Campaign"})).toBeEnabled();
        expect(screen.getByRole("option", {name: "8"})).toBeDisabled();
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
