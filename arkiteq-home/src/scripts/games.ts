/**
 * Broad tags people actually filter by (agreed with André, 17 Dec 2026).
 * The order here is the order of the filter chips.
 */
export const GAME_TAGS = [
    "Cooperative",
    "Competitive",
    "Victory point win",
    "Card Game",
    "Bluffing",
    "Deduction",
    "Campaign",
    /** Light games for groups: must support 5 or more players. */
    "Party",
] as const;

export type GameTag = typeof GAME_TAGS[number];

export interface Game {
    title: string;
    tags: GameTag[];
    averageDuration: number;
    minPlayers: number;
    maxPlayers: number;
    /** Player counts voted "Best" in the BoardGameGeek community poll. */
    bestPlayers?: number[];
    /** BoardGameGeek id, used to link to the game's page. */
    bggId?: number;
    route: string;
}

export function getGames() {

    const games : Game[] = [
        {
            title: "Exploding Kittens",
            tags: ["Competitive", "Card Game", "Party"],
            averageDuration: 15,
            minPlayers: 2,
            maxPlayers: 10,
            route: "ek"
        },
        {
            title: "DorfRomantik",
            tags: ["Cooperative", "Campaign"],
            averageDuration: 60,
            minPlayers: 1,
            maxPlayers: 6,
            route: "romantik"
        },
        {
            title: "Ticket to Ride: Europe",
            tags: ["Competitive", "Victory point win"],
            averageDuration: 60,
            minPlayers: 2,
            maxPlayers: 5,
            route: "ttr-europe"
        },
        {
            title: "Ticket to Ride: Amsterdam",
            tags: ["Competitive", "Victory point win"],
            averageDuration: 30,
            minPlayers: 2,
            maxPlayers: 4,
            route: "ttr-amsterdam"
        },
        {
            title: "Century Golem - Eastern Mountains",
            tags: ["Competitive", "Victory point win"],
            averageDuration: 45,
            minPlayers: 2,
            maxPlayers: 4,
            route: "century-golem-2"
        },
        {
            title: "Night Of The Ninja",
            tags: ["Competitive", "Bluffing", "Deduction", "Party"],
            averageDuration: 30,
            minPlayers: 4,
            maxPlayers: 11,
            route: "night-of-the-ninja"
        },
        {
            title: "5 Minute Dungeon",
            tags: ["Cooperative", "Card Game"],
            averageDuration: 30,
            minPlayers: 2,
            maxPlayers: 5,
            route: "5-minute-dungeon"
        },
        {
            title: "Here To Slay",
            tags: ["Competitive", "Card Game"],
            averageDuration: 45,
            minPlayers: 2,
            maxPlayers: 6,
            route: "here-to-slay"
        },
        {
            title: "Unstable Unicorns",
            tags: ["Competitive", "Card Game", "Party"],
            averageDuration: 30,
            minPlayers: 2,
            maxPlayers: 8,
            route: "unstable-unicorns"
        },
        {
            title: "Mantis",
            tags: ["Competitive", "Card Game", "Party"],
            averageDuration: 20,
            minPlayers: 2,
            maxPlayers: 6,
            route: "mantis"
        },
        {
            title: "Skull",
            tags: ["Competitive", "Bluffing", "Party"],
            averageDuration: 45,
            minPlayers: 3,
            maxPlayers: 6,
            route: "skull"
        },
        {
            title: "Skull King",
            tags: ["Competitive", "Card Game", "Victory point win", "Party"],
            averageDuration: 45,
            minPlayers: 2,
            maxPlayers: 8,
            route: "skull-king"
        },
        {
            title: "Splendor",
            tags: ["Competitive", "Victory point win"],
            averageDuration: 45,
            minPlayers: 2,
            maxPlayers: 4,
            route: "splendor"
        },
        {
            title: "Istanbul",
            tags: ["Competitive"],
            averageDuration: 45,
            minPlayers: 2,
            maxPlayers: 4,
            route: "istanbul"
        },
        {
            title: "Dobble - Harry Potter",
            tags: ["Competitive", "Card Game", "Party"],
            averageDuration: 15,
            minPlayers: 2,
            maxPlayers: 8,
            route: "dobble-hp"
        },
        {
            title: "Jungle Speed",
            tags: ["Competitive", "Card Game", "Party"],
            averageDuration: 20,
            minPlayers: 2,
            maxPlayers: 10,
            route: "jungle-speed"
        },
        {
            title: "Santa Cookie Elf Candy Snowman",
            tags: ["Competitive", "Card Game", "Party"],
            averageDuration: 30,
            minPlayers: 3,
            maxPlayers: 8,
            route: "santa-cookie-elf-candy-snowman"
        },
        {
            title: "Secret Hitler",
            tags: ["Competitive", "Bluffing", "Deduction", "Party"],
            averageDuration: 60,
            minPlayers: 5,
            maxPlayers: 10,
            route: "secret-hitler"
        },
        {
            title: "Ten",
            tags: ["Competitive", "Card Game"],
            averageDuration: 30,
            minPlayers: 2,
            maxPlayers: 5,
            route: "ten"
        },
        {
            title: "Skyjo",
            tags: ["Competitive", "Card Game", "Party"],
            averageDuration: 30,
            minPlayers: 2,
            maxPlayers: 8,
            route: "skyjo"
        },
        {
            title: "Sushi Go",
            tags: ["Competitive", "Card Game", "Victory point win"],
            averageDuration: 20,
            minPlayers: 2,
            maxPlayers: 5,
            route: "sushi-go"
        },
        {
            title: "Virus",
            tags: ["Competitive", "Card Game", "Party"],
            averageDuration: 20,
            minPlayers: 2,
            maxPlayers: 6,
            route: "virus"
        },
        {
            title: "Panic Lab",
            tags: ["Competitive", "Party"],
            averageDuration: 30,
            minPlayers: 2,
            maxPlayers: 10,
            route: "panic-lab"
        },
        {
            title: "Sherlock",
            tags: ["Cooperative", "Card Game", "Deduction"],
            averageDuration: 30,
            minPlayers: 2,
            maxPlayers: 10,
            route: "sherlock"
        },
        {
            title: "Sagrada",
            tags: ["Competitive", "Victory point win"],
            averageDuration: 45,
            minPlayers: 1,
            maxPlayers: 6,
            route: "sagrada"
        },
        {
            title: "Secret Code",
            tags: ["Competitive", "Deduction", "Party"],
            averageDuration: 45,
            minPlayers: 4,
            maxPlayers: 8,
            route: "secret-code"
        },
        {
            title: "Downforce",
            tags: ["Competitive"],
            averageDuration: 30,
            minPlayers: 2,
            maxPlayers: 6,
            route: "downforce"
        }
    ]

    return games
}
/**
 * Routes (relative to /game-picker) that already have a dedicated page.
 * Empty for now: the Exploding Kittens helper is no longer published (see routes/exploding-kittens.tsx).
 */
export const AVAILABLE_GAME_ROUTES: string[] = [];

export function hasGamePage(game: Game) {
    return AVAILABLE_GAME_ROUTES.includes(game.route);
}

export interface GameFilters {
    /** Number of people playing; null means any. */
    players: number | null;
    /** Maximum average duration in minutes; null means any. */
    maxDuration: number | null;
    /** A game matches if it has at least one of these tags; empty means any. */
    tags: GameTag[];
}

export const EMPTY_FILTERS: GameFilters = { players: null, maxDuration: null, tags: [] };

export function filterGames(games: Game[], filters: GameFilters) {
    return games.filter(game => {
        if (filters.players !== null &&
            (filters.players < game.minPlayers || filters.players > game.maxPlayers)) {
            return false;
        }
        if (filters.maxDuration !== null && game.averageDuration > filters.maxDuration) {
            return false;
        }
        if (filters.tags.length > 0 &&
            !game.tags.some(tag => filters.tags.includes(tag))) {
            return false;
        }
        return true;
    });
}

/** Tags used by at least one game, in GAME_TAGS order. */
export function getUsedTags(games: Game[]) {
    const used = new Set(games.flatMap(game => game.tags));
    return GAME_TAGS.filter(tag => used.has(tag));
}

export function getBggUrl(game: Game) {
    return game.bggId === undefined ? null : `https://boardgamegeek.com/boardgame/${game.bggId}`;
}

/** Formats a list of player counts, joining consecutive numbers into ranges: [2, 3, 4, 6] -> "2–4, 6". */
export function formatPlayerCounts(counts: number[]) {
    const sorted = Array.from(new Set(counts)).sort((a, b) => a - b);
    const parts: string[] = [];
    let start = 0;
    for (let i = 1; i <= sorted.length; i++) {
        if (i === sorted.length || sorted[i] !== sorted[i - 1] + 1) {
            parts.push(i - 1 === start ? `${sorted[start]}` : `${sorted[start]}–${sorted[i - 1]}`);
            start = i;
        }
    }
    return parts.join(", ");
}

export function formatPlayers(game: Game) {
    const range = game.minPlayers === game.maxPlayers
        ? `${game.minPlayers} players`
        : `${game.minPlayers}–${game.maxPlayers} players`;
    return game.bestPlayers && game.bestPlayers.length > 0
        ? `${range} · Best: ${formatPlayerCounts(game.bestPlayers)}`
        : range;
}

export function getPlayerRange(games: Game[]) {
    return {
        min: Math.min(...games.map(game => game.minPlayers)),
        max: Math.max(...games.map(game => game.maxPlayers)),
    };
}

/** Picks a random game, avoiding `previous` when there is another option. */
export function pickRandomGame(games: Game[], previous?: Game | null, random: () => number = Math.random) {
    if (games.length === 0) {
        return null;
    }
    const pool = games.length > 1 && previous ? games.filter(game => game !== previous) : games;
    return pool[Math.floor(random() * pool.length)];
}
