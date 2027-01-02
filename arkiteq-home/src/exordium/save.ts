import {Game, newGame} from "./engine";

const KEY = "exordium-save";

/** Reads the saved game. A missing, broken or older save starts a new one. */
export function loadGame(): Game {
    const fresh = newGame(Math.floor(Math.random() * 2 ** 31));
    try {
        const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Game | null;
        return saved?.version === fresh.version ? {...fresh, ...saved} : fresh;
    } catch {
        return fresh;
    }
}

/** Saves the game on this device. Returns false when the browser refuses, as in some private windows. */
export function saveGame(game: Game) {
    try {
        localStorage.setItem(KEY, JSON.stringify(game));
        return true;
    } catch {
        return false;
    }
}
