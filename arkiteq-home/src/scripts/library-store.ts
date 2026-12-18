import {Game, GameTag} from "./games";

/**
 * Games André adds to or removes from the Game Library are kept in this browser only
 * (local storage), on top of the built-in list in games.ts. Visitors always start from the built-in list.
 */
export interface AddedGame {
    title: string;
    tags: GameTag[];
    route: string;
}

export interface LibraryChanges {
    added: AddedGame[];
    /** Routes of built-in games taken off the shelf. */
    removed: string[];
}

export const LIBRARY_STORAGE_KEY = "arkiteq.gameLibrary.v1";

const NO_CHANGES: LibraryChanges = {added: [], removed: []};

export function loadLibraryChanges(storage: Storage | undefined = globalThis.localStorage): LibraryChanges {
    try {
        const parsed = JSON.parse(storage?.getItem(LIBRARY_STORAGE_KEY) ?? "null");
        if (!parsed || !Array.isArray(parsed.added) || !Array.isArray(parsed.removed)) return NO_CHANGES;
        return {added: parsed.added, removed: parsed.removed};
    } catch {
        return NO_CHANGES;
    }
}

export function saveLibraryChanges(changes: LibraryChanges, storage: Storage | undefined = globalThis.localStorage) {
    try {
        storage?.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(changes));
    } catch {
        // Private mode or full storage: the change still shows until the page is reloaded.
    }
}

/** Added games only know their title and tags: players and time stay unknown (0). */
export function toGame(added: AddedGame): Game {
    return {title: added.title, tags: added.tags, route: added.route, averageDuration: 0, minPlayers: 0, maxPlayers: 0, custom: true};
}

/** The built-in games minus the removed ones, then the added ones at the end of the shelf. */
export function applyLibraryChanges(games: Game[], changes: LibraryChanges): Game[] {
    const removed = new Set(changes.removed);
    return [...games.filter(game => !removed.has(game.route)), ...changes.added.map(toGame)];
}

export function addGame(changes: LibraryChanges, title: string, tags: GameTag[], now = Date.now()): LibraryChanges {
    const slug = title.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return {...changes, added: [...changes.added, {title: title.trim(), tags, route: `custom-${slug}-${now}`}]};
}

export function removeGame(changes: LibraryChanges, game: Game): LibraryChanges {
    return game.custom
        ? {...changes, added: changes.added.filter(added => added.route !== game.route)}
        : {...changes, removed: [...changes.removed, game.route]};
}
