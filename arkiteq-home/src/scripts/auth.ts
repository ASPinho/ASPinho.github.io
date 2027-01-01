import type {Auth} from "firebase/auth";
import {firebaseConfig} from "./firebase-config";

export interface AppUser {
    /* Stable id for the account. Anything saved per user should point to this, not to the email. */
    id: string;
    email: string;
}

export const isLoginAvailable = () => firebaseConfig !== null;

let authPromise: Promise<{auth: Auth, sdk: typeof import("firebase/auth")}> | undefined;

// Firebase is only downloaded when it is needed, so the rest of the site stays light.
function loadAuth() {
    authPromise ??= (async () => {
        if (!firebaseConfig) throw new Error("Firebase is not configured");
        const [{initializeApp}, sdk] = await Promise.all([import("firebase/app"), import("firebase/auth")]);
        return {auth: sdk.getAuth(initializeApp(firebaseConfig)), sdk};
    })().catch((error) => {
        // A failed download (e.g. offline) can be tried again.
        authPromise = undefined;
        throw error;
    });
    return authPromise;
}

/* Calls back with the signed-in user, or null, now and on every change. Returns the unsubscribe function. */
export function watchUser(callback: (user: AppUser | null) => void): () => void {
    let stopped = false;
    let unsubscribe = () => {};
    loadAuth().then(({auth, sdk}) => {
        if (stopped) return;
        unsubscribe = sdk.onAuthStateChanged(auth, (user) =>
            callback(user ? {id: user.uid, email: user.email ?? ""} : null));
    }).catch(() => {
        if (!stopped) callback(null);
    });
    return () => {
        stopped = true;
        unsubscribe();
    };
}

export async function signIn(email: string, password: string) {
    const {auth, sdk} = await loadAuth();
    await sdk.signInWithEmailAndPassword(auth, email, password);
}

export async function signOutUser() {
    const {auth, sdk} = await loadAuth();
    await sdk.signOut(auth);
}

export async function sendPasswordReset(email: string) {
    const {auth, sdk} = await loadAuth();
    try {
        await sdk.sendPasswordResetEmail(auth, email);
    } catch (error) {
        // Do not reveal whether an account exists.
        if (errorCode(error) !== "auth/user-not-found") throw error;
    }
}

const errorCode = (error: unknown) => (error as {code?: string} | null)?.code;

/* What to tell the visitor. Never says which of the two fields was wrong. */
export function authErrorMessage(error: unknown): string {
    switch (errorCode(error)) {
        case "auth/invalid-credential":
        case "auth/invalid-email":
        case "auth/user-not-found":
        case "auth/wrong-password":
            return "Wrong email or password.";
        case "auth/user-disabled":
            return "This account is disabled.";
        case "auth/too-many-requests":
            return "Too many attempts. Wait a few minutes and try again.";
        case "auth/quota-exceeded":
            return "Sign in is paused because the free limit was reached. Try again later.";
        case "auth/network-request-failed":
            return "No connection. Check your internet and try again.";
        default:
            return "Something went wrong. Try again.";
    }
}
