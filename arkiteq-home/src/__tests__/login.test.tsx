import {beforeEach, describe, expect, it, vi} from "vitest";
import React from "react";
import {fireEvent, render, screen} from "@testing-library/react";
import {MemoryRouter} from "react-router";

const fb = vi.hoisted(() => ({
    config: {firebaseConfig: {projectId: "test"} as object | null},
    notify: (_user: unknown) => {},
    user: null as null | {uid: string, email: string},
    signIn: vi.fn(),
    signOut: vi.fn(),
    reset: vi.fn(),
}));

vi.mock("../scripts/firebase-config", () => ({
    get firebaseConfig() { return fb.config.firebaseConfig; },
}));
vi.mock("firebase/app", () => ({initializeApp: () => ({})}));
vi.mock("firebase/auth", () => ({
    getAuth: () => ({}),
    onAuthStateChanged: (_auth: unknown, next: (user: unknown) => void) => {
        fb.notify = next;
        next(fb.user);
        return () => {};
    },
    signInWithEmailAndPassword: fb.signIn,
    signOut: fb.signOut,
    sendPasswordResetEmail: fb.reset,
}));

import Login from "../routes/login";
import Portfolio from "../routes/portfolio";

const show = (page: React.ReactNode) => render(<MemoryRouter>{page}</MemoryRouter>);
const type = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), {target: {value}});

beforeEach(() => {
    fb.config.firebaseConfig = {projectId: "test"};
    fb.user = null;
    fb.signIn.mockReset().mockResolvedValue({});
    fb.signOut.mockReset().mockResolvedValue(undefined);
    fb.reset.mockReset().mockResolvedValue(undefined);
});

describe("login", () => {
    it("signs in, shows the account and signs out", async () => {
        const account = {uid: "u1", email: "someone@example.com"};
        fb.signIn.mockImplementation(async () => fb.notify(account));
        fb.signOut.mockImplementation(async () => fb.notify(null));
        show(<Login/>);
        await screen.findByLabelText("Email");
        type("Email", " someone@example.com ");
        type("Password", "secret pass");
        fireEvent.click(screen.getByRole("button", {name: "Sign in"}));
        expect(await screen.findByText("someone@example.com")).toBeInTheDocument();
        expect(fb.signIn).toHaveBeenCalledWith({}, "someone@example.com", "secret pass");
        fireEvent.click(screen.getByRole("button", {name: "Sign out"}));
        expect(await screen.findByLabelText("Password")).toBeInTheDocument();
    });

    it("shows one message for a wrong email or password", async () => {
        fb.signIn.mockRejectedValue({code: "auth/invalid-credential"});
        show(<Login/>);
        await screen.findByLabelText("Email");
        type("Email", "a@example.com");
        type("Password", "nope");
        fireEvent.click(screen.getByRole("button", {name: "Sign in"}));
        expect(await screen.findByRole("alert")).toHaveTextContent("Wrong email or password.");
    });

    it("sends a reset email without revealing whether the account exists", async () => {
        fb.reset.mockRejectedValue({code: "auth/user-not-found"});
        show(<Login/>);
        fireEvent.click(await screen.findByRole("button", {name: "Forgot password?"}));
        type("Email", "a@example.com");
        fireEvent.click(screen.getByRole("button", {name: "Send email"}));
        expect(await screen.findByText("If that account exists, an email is on its way.")).toBeInTheDocument();
    });

    it("offers no way to create an account", async () => {
        show(<Login/>);
        await screen.findByLabelText("Email");
        expect(screen.queryByText(/create account/i)).not.toBeInTheDocument();
    });

    it("links to the login from the home page, by state", async () => {
        fb.user = {uid: "u1", email: "a@example.com"};
        show(<Portfolio/>);
        expect(await screen.findByRole("link", {name: "Account"})).toHaveAttribute("href", "/login");
    });

    it("hides the link while Firebase is not configured", () => {
        fb.config.firebaseConfig = null;
        show(<Portfolio/>);
        expect(screen.queryByRole("link", {name: /Sign in|Account/})).not.toBeInTheDocument();
    });
});
