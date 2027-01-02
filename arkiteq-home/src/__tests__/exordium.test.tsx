import {beforeEach, describe, expect, it} from "vitest";
import React from "react";
import {fireEvent, render, screen, within} from "@testing-library/react";
import {MemoryRouter} from "react-router";
import Exordium from "../routes/exordium";
import Portfolio from "../routes/portfolio";

const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", {name}));
const row = (name: RegExp) => within(screen.getByRole("dialog")).getByRole("button", {name});

beforeEach(() => localStorage.clear());

describe("Exordium", () => {
    it("is not linked from the home page", () => {
        render(<MemoryRouter><Portfolio/></MemoryRouter>);
        expect(document.querySelector("a[href*=exordium]")).toBeNull();
    });

    it("plays a day: place cubes, end the day, open the packs and start the next one", () => {
        render(<Exordium/>);
        click("Start day 1");
        click(/Meadow: Main quest/);
        fireEvent.click(row(/10 XP, 4 gold/));
        expect(screen.getByText("20 cubes left")).toBeInTheDocument();
        fireEvent.click(row(/10 XP, 4 gold/));
        expect(screen.getByText("24 cubes left")).toBeInTheDocument();
        fireEvent.click(row(/10 XP, 4 gold/));
        click("Done");
        click(/Meadow: Grind/);
        fireEvent.click(row(/First fight/));
        click("Done");

        click("End day");
        click("16 left. End?");
        expect(screen.getByRole("heading", {name: "Day 1 rewards"})).toBeInTheDocument();
        click("Open the Grind pack");
        click("Continue");
        expect(screen.getByText("+20 XP")).toBeInTheDocument();
        click("Start day 2");
        expect(screen.getByText("20/30")).toBeInTheDocument();
    });

    it("shows how hard a subzone is for your level, not its number", () => {
        render(<Exordium/>);
        click("Start day 1");
        expect(screen.getByRole("group", {name: "Meadow, Normal"})).toHaveTextContent(/^Meadow$/);
    });

    it("offers repeated fights one at a time, without calling the next ones closed", () => {
        render(<Exordium/>);
        click("Start day 1");
        click(/Meadow: Grind/);
        expect(row(/Second fight/)).toBeDisabled();
        expect(screen.getByRole("dialog")).not.toHaveTextContent("Closed");
        fireEvent.click(row(/First fight/));
        expect(row(/Second fight/)).toBeEnabled();
    });

    it("disables squares you have no cubes for", () => {
        render(<Exordium/>);
        click("Start day 1");
        click(/Meadow: Grind/);
        ["First", "Second", "Third", "Fourth", "Fifth", "Sixth"].forEach(name => fireEvent.click(row(new RegExp(`${name} fight`))));
        click("Done");
        expect(screen.getByRole("button", {name: /Meadow: Main quest/})).toBeDisabled();
        expect(screen.getByRole("button", {name: /Meadow: Grind/})).toBeEnabled();
    });

    it("keeps the game on the device, and starts again only when asked twice", () => {
        const first = render(<Exordium/>);
        click("Start day 1");
        click("End day");
        click("24 left. End?");
        click("Start day 2");
        first.unmount();

        render(<Exordium/>);
        expect(screen.queryByRole("button", {name: "Start day 1"})).not.toBeInTheDocument();
        click("Bag");
        expect(screen.getByText("Day 2")).toBeInTheDocument();
        click("New game");
        click("Erase");
        expect(screen.getByRole("button", {name: "Start day 1"})).toBeInTheDocument();
    });

    it("starts a new game when the save is broken", () => {
        localStorage.setItem("exordium-save", "{broken");
        render(<Exordium/>);
        expect(screen.getByRole("button", {name: "Start day 1"})).toBeInTheDocument();
    });
});
