import bggData from "../data/bgg.json";
/**
 * Broad tags people actually filter by (agreed with André, 17 Dec 2026).
 * The order here is the order of the filter chips.
 */
export const GAME_TAGS = [
    "Cooperative",
    "Competitive",
    "Victory points",
    "Card Game",
    "Bluffing",
    "Deduction",
    "Campaign",
    /** Played once: the game changes for good (stickers, torn cards). Never in the Game Picker. */
    "Legacy",
    /** Light games for groups: must support 5 or more players. */
    "Party",
    /** Built on the Pandemic system: spreading threats, outbreaks and cures. */
    "Pandemic",
    /** Players follow suit and win tricks. */
    "Trick Taking",
    /** Heroes explore rooms, fight monsters and get loot. */
    "Dungeon Crawler",
    /** Players build their own deck of cards during the game. */
    "Deck Building",
] as const;

export type GameTag = typeof GAME_TAGS[number];

/** One game in src/data/bgg.json. */
export interface BggGame {
    name: string;
    minPlayers: number;
    maxPlayers: number;
    playingTime: number;
    bestPlayers: number[];
    weight: number | null;
}

export interface Game {
    title: string;
    /** Smaller second line for long titles, e.g. the edition or expansion name. */
    subtitle?: string;
    tags: GameTag[];
    averageDuration: number;
    minPlayers: number;
    maxPlayers: number;
    /** BoardGameGeek weight (complexity), 1 to 5. */
    weight?: number;
    /** Player counts voted "Best" in the BoardGameGeek community poll. */
    bestPlayers?: number[];
    /** BoardGameGeek id, used to link to the game's page. */
    bggId?: number;
    route: string;
    /** Added by hand in the Game Library (this browser only): players and time are unknown. */
    custom?: boolean;
}

export function getGames() {

    // Rebuilt from André's shelves (17 Dec 2026). Expansions that need a base game are left out,
    // except Ticket to Ride: Japan, which plays as its own variant.
    const games : Game[] = [
        {title: "Fate of the Fellowship", tags: ["Cooperative", "Pandemic"], averageDuration: 150, minPlayers: 1, maxPlayers: 5, bggId: 436217, weight: 3.00, route: "fate-of-the-fellowship"},
        {title: "The Hobbit", subtitle: "There and Back Again", tags: ["Competitive", "Victory points"], averageDuration: 30, minPlayers: 1, maxPlayers: 4, bggId: 436215, weight: 2.20, route: "hobbit-there-and-back-again"},
        {title: "The Lord of the Rings", subtitle: "The Card Game", tags: ["Cooperative", "Card Game", "Campaign"], averageDuration: 120, minPlayers: 1, maxPlayers: 4, bggId: 349067, weight: 3.60, route: "lotr-lcg"},
        {title: "The Lord of the Rings", subtitle: "Duel for Middle-earth", tags: ["Competitive"], averageDuration: 30, minPlayers: 2, maxPlayers: 2, bggId: 421006, weight: 2.10, route: "lotr-duel"},
        {title: "The Fellowship of the Ring", subtitle: "Trick-Taking Game", tags: ["Cooperative", "Card Game", "Campaign", "Trick Taking"], averageDuration: 20, minPlayers: 1, maxPlayers: 4, bggId: 429293, weight: 2.00, route: "fellowship-trick-taking"},
        {title: "The Two Towers", subtitle: "Trick-Taking Game", tags: ["Cooperative", "Card Game", "Campaign", "Trick Taking"], averageDuration: 20, minPlayers: 1, maxPlayers: 4, bggId: 448271, weight: 2.30, route: "two-towers-trick-taking"},
        {title: "Gloomhaven", tags: ["Cooperative", "Campaign", "Dungeon Crawler"], averageDuration: 120, minPlayers: 1, maxPlayers: 4, bggId: 174430, weight: 3.92, route: "gloomhaven"},
        {title: "Frosthaven", tags: ["Cooperative", "Campaign", "Dungeon Crawler"], averageDuration: 180, minPlayers: 1, maxPlayers: 4, bggId: 295770, weight: 4.40, route: "frosthaven"},
        {title: "Gloomhaven", subtitle: "Buttons & Bugs", tags: ["Campaign", "Dungeon Crawler"], averageDuration: 20, minPlayers: 1, maxPlayers: 1, bggId: 393672, weight: 3.30, route: "gloomhaven-buttons-and-bugs"},
        {title: "Gloomhaven", subtitle: "Pub Crawlers", tags: ["Campaign", "Dungeon Crawler"], averageDuration: 30, minPlayers: 1, maxPlayers: 1, bggId: 473161, route: "gloomhaven-pub-crawlers"},
        {title: "Mage Knight", tags: ["Competitive", "Victory points"], averageDuration: 240, minPlayers: 1, maxPlayers: 4, bggId: 96848, weight: 4.38, route: "mage-knight"},
        {title: "Earthborne Rangers", tags: ["Cooperative", "Card Game", "Campaign"], averageDuration: 240, minPlayers: 1, maxPlayers: 4, bggId: 342900, weight: 3.50, route: "earthborne-rangers"},
        {title: "Spirit Island", tags: ["Cooperative", "Card Game"], averageDuration: 120, minPlayers: 1, maxPlayers: 4, bggId: 162886, weight: 4.08, route: "spirit-island"},
        {title: "Pandemic Legacy", subtitle: "Season 1", tags: ["Cooperative", "Campaign", "Legacy", "Pandemic"], averageDuration: 60, minPlayers: 2, maxPlayers: 4, bggId: 161936, weight: 2.83, route: "pandemic-legacy-s1"},
        {title: "Vantage", tags: ["Cooperative"], averageDuration: 180, minPlayers: 1, maxPlayers: 6, bggId: 420033, weight: 2.30, route: "vantage"},
        {title: "Scythe", tags: ["Cooperative", "Competitive", "Victory points"], averageDuration: 115, minPlayers: 1, maxPlayers: 5, bggId: 169786, weight: 3.45, route: "scythe"},
        {title: "The Siege of Runedar", tags: ["Cooperative", "Card Game", "Deck Building"], averageDuration: 90, minPlayers: 1, maxPlayers: 4, bggId: 333539, weight: 2.30, route: "siege-of-runedar"},
        {title: "Sherlock Holmes Consulting Detective", subtitle: "The Thames Murders", tags: ["Cooperative", "Deduction"], averageDuration: 120, minPlayers: 1, maxPlayers: 8, bggId: 2511, weight: 2.70, route: "sherlock-holmes-thames-murders"},
        {title: "Leviathan Wilds", tags: ["Cooperative", "Card Game"], averageDuration: 90, minPlayers: 1, maxPlayers: 4, bggId: 358737, weight: 2.50, route: "leviathan-wilds"},
        {title: "A Gest of Robin Hood", tags: ["Competitive"], averageDuration: 90, minPlayers: 2, maxPlayers: 2, bggId: 338376, weight: 3.00, route: "gest-of-robin-hood"},
        {title: "World of Warcraft", subtitle: "Wrath of the Lich King", tags: ["Cooperative", "Pandemic"], averageDuration: 60, minPlayers: 1, maxPlayers: 5, bggId: 342848, weight: 2.30, route: "wow-wrath-of-the-lich-king"},
        {title: "Earth", tags: ["Competitive", "Victory points", "Card Game"], averageDuration: 90, minPlayers: 1, maxPlayers: 5, bggId: 350184, weight: 2.90, route: "earth"},
        {title: "Terraforming Mars", subtitle: "Ares Expedition", tags: ["Cooperative", "Competitive", "Victory points", "Card Game"], averageDuration: 60, minPlayers: 1, maxPlayers: 4, bggId: 328871, weight: 2.90, route: "terraforming-mars-ares"},
        {title: "Wyrmspan", tags: ["Competitive", "Victory points", "Card Game"], averageDuration: 90, minPlayers: 1, maxPlayers: 5, bggId: 410201, weight: 2.80, route: "wyrmspan"},
        {title: "Libertalia", subtitle: "Winds of Galecrest", tags: ["Competitive", "Victory points", "Card Game"], averageDuration: 60, minPlayers: 1, maxPlayers: 6, bggId: 356033, weight: 2.20, route: "libertalia"},
        {title: "Flamecraft", tags: ["Competitive", "Victory points"], averageDuration: 60, minPlayers: 1, maxPlayers: 5, bggId: 336986, weight: 2.20, route: "flamecraft"},
        {title: "The Quest for El Dorado", tags: ["Competitive", "Deck Building"], averageDuration: 60, minPlayers: 2, maxPlayers: 4, bggId: 217372, weight: 1.90, route: "quest-for-el-dorado"},
        {title: "Downforce", tags: ["Competitive"], averageDuration: 40, minPlayers: 2, maxPlayers: 6, bggId: 215311, weight: 1.70, route: "downforce"},
        {title: "Harmonies", tags: ["Competitive", "Victory points"], averageDuration: 45, minPlayers: 1, maxPlayers: 4, bggId: 414317, weight: 2.00, route: "harmonies"},
        {title: "Rolling Realms", tags: ["Competitive", "Victory points"], averageDuration: 30, minPlayers: 1, maxPlayers: 6, bggId: 305682, weight: 2.00, route: "rolling-realms"},
        {title: "Let's Go! To Japan", tags: ["Competitive", "Victory points", "Card Game"], averageDuration: 60, minPlayers: 1, maxPlayers: 4, bggId: 368173, weight: 2.30, route: "lets-go-to-japan"},
        {title: "Living Forest", tags: ["Competitive", "Deck Building"], averageDuration: 40, minPlayers: 2, maxPlayers: 4, bggId: 328479, weight: 2.20, route: "living-forest"},
        {title: "Stardew Valley", subtitle: "The Board Game", tags: ["Cooperative"], averageDuration: 150, minPlayers: 1, maxPlayers: 4, bggId: 332290, weight: 2.80, route: "stardew-valley"},
        {title: "Dorfromantik", subtitle: "The Board Game", tags: ["Cooperative", "Campaign"], averageDuration: 60, minPlayers: 1, maxPlayers: 6, bggId: 370591, weight: 1.60, route: "dorfromantik"},
        {title: "Arraial", tags: ["Competitive", "Victory points"], averageDuration: 30, minPlayers: 1, maxPlayers: 4, bggId: 246150, weight: 1.60, route: "arraial"},
        {title: "Deckers", tags: ["Cooperative", "Card Game"], averageDuration: 90, minPlayers: 1, maxPlayers: 4, bggId: 443306, weight: 3.80, route: "deckers"},
        {title: "Dungeon Crawler Carl", subtitle: "Unstoppable", tags: ["Cooperative", "Card Game", "Campaign", "Dungeon Crawler"], averageDuration: 60, minPlayers: 1, maxPlayers: 2, bggId: 459928, weight: 3.17, route: "dcc-unstoppable"},
        {title: "Kinfire Delve", subtitle: "Scorn's Stockade", tags: ["Cooperative", "Card Game"], averageDuration: 60, minPlayers: 1, maxPlayers: 2, bggId: 404538, weight: 2.10, route: "kinfire-delve-scorns-stockade"},
        {title: "Ticket to Ride", subtitle: "Europe", tags: ["Competitive", "Victory points"], averageDuration: 60, minPlayers: 2, maxPlayers: 5, bggId: 14996, weight: 1.90, route: "ttr-europe"},
        {title: "Ticket to Ride", subtitle: "Amsterdam", tags: ["Competitive", "Victory points"], averageDuration: 15, minPlayers: 2, maxPlayers: 4, bggId: 309113, weight: 1.50, route: "ttr-amsterdam"},
        {title: "Ticket to Ride Legacy", subtitle: "Legends of the West", tags: ["Competitive", "Victory points", "Campaign", "Legacy"], averageDuration: 90, minPlayers: 2, maxPlayers: 5, bggId: 390092, weight: 2.60, route: "ttr-legends-of-the-west"},
        {title: "Ticket to Ride", subtitle: "Japan", tags: ["Competitive", "Victory points"], averageDuration: 60, minPlayers: 2, maxPlayers: 5, bggId: 288679, weight: 2.02, route: "ttr-japan"},
        {title: "The Crew", subtitle: "Journey to the Ends of the Earth", tags: ["Cooperative", "Card Game", "Campaign", "Trick Taking"], averageDuration: 20, minPlayers: 2, maxPlayers: 5, bggId: 462192, weight: 2.22, route: "the-crew-ends-of-the-earth"},
        {title: "Night of the Ninja", tags: ["Competitive", "Bluffing", "Deduction", "Party"], averageDuration: 30, minPlayers: 4, maxPlayers: 11, bggId: 306321, weight: 1.90, route: "night-of-the-ninja"},
        {title: "Splendor Duel", tags: ["Competitive", "Victory points"], averageDuration: 30, minPlayers: 2, maxPlayers: 2, bggId: 364073, weight: 2.00, route: "splendor-duel"},
        {title: "Trio", tags: ["Competitive", "Card Game", "Party"], averageDuration: 15, minPlayers: 3, maxPlayers: 6, bggId: 352515, weight: 1.00, route: "trio"},
        {title: "Patchwork", tags: ["Competitive", "Victory points"], averageDuration: 30, minPlayers: 2, maxPlayers: 2, bggId: 163412, weight: 1.60, route: "patchwork"},
        {title: "Ten", tags: ["Competitive", "Card Game"], averageDuration: 30, minPlayers: 1, maxPlayers: 5, bggId: 335609, weight: 1.40, route: "ten"},
        {title: "Sail", tags: ["Cooperative", "Card Game", "Trick Taking"], averageDuration: 20, minPlayers: 2, maxPlayers: 2, bggId: 377470, weight: 2.20, route: "sail"},
        {title: "Tiny Epic Dungeons", tags: ["Cooperative", "Dungeon Crawler"], averageDuration: 60, minPlayers: 1, maxPlayers: 4, bggId: 331787, weight: 3.10, route: "tiny-epic-dungeons"},
        {title: "Tiny Epic Mechs", tags: ["Competitive", "Victory points"], averageDuration: 60, minPlayers: 1, maxPlayers: 4, bggId: 257283, weight: 2.60, route: "tiny-epic-mechs"},
        {title: "Tiny Epic Zombies", tags: ["Cooperative", "Competitive", "Pandemic"], averageDuration: 45, minPlayers: 1, maxPlayers: 5, bggId: 244536, weight: 2.50, route: "tiny-epic-zombies"},
        {title: "Sky Team", tags: ["Cooperative"], averageDuration: 20, minPlayers: 2, maxPlayers: 2, bggId: 373106, weight: 2.00, route: "sky-team"},
        {title: "Exploding Kittens", tags: ["Competitive", "Card Game", "Party"], averageDuration: 15, minPlayers: 2, maxPlayers: 10, bggId: 256804, weight: 1.10, route: "ek"},
        {title: "Skull", tags: ["Competitive", "Bluffing", "Party"], averageDuration: 45, minPlayers: 3, maxPlayers: 6, bggId: 92415, weight: 1.10, route: "skull"},
        {title: "Century: Golem Edition", tags: ["Competitive", "Victory points", "Card Game"], averageDuration: 45, minPlayers: 2, maxPlayers: 5, bggId: 232832, weight: 1.70, route: "century-golem"},
        {title: "Century: Golem Edition", subtitle: "An Endless World", tags: ["Competitive", "Victory points", "Card Game"], averageDuration: 45, minPlayers: 2, maxPlayers: 4, bggId: 312318, weight: 2.10, route: "century-golem-endless-world"},
        {title: "Century: Golem Edition", subtitle: "Eastern Mountains", tags: ["Competitive", "Victory points", "Card Game"], averageDuration: 45, minPlayers: 2, maxPlayers: 4, bggId: 283619, weight: 2.10, route: "century-golem-eastern-mountains"},
        {title: "Mantis", tags: ["Competitive", "Card Game", "Party"], averageDuration: 10, minPlayers: 2, maxPlayers: 6, bggId: 358690, weight: 1.10, route: "mantis"},
        {title: "Skyjo Action", tags: ["Competitive", "Card Game", "Party"], averageDuration: 30, minPlayers: 2, maxPlayers: 8, bggId: 301242, weight: 1.10, route: "skyjo-action"},
        {title: "Virus!", tags: ["Competitive", "Card Game", "Party"], averageDuration: 20, minPlayers: 2, maxPlayers: 6, bggId: 180020, weight: 1.10, route: "virus"},
        {title: "Sherlock 13", tags: ["Competitive", "Card Game", "Deduction"], averageDuration: 15, minPlayers: 2, maxPlayers: 4, bggId: 149869, weight: 1.60, route: "sherlock-13"},
        {title: "Codenames", tags: ["Competitive", "Deduction", "Party"], averageDuration: 15, minPlayers: 2, maxPlayers: 8, bggId: 178900, weight: 1.30, route: "codenames"},
    ];

    return games.map(game => withBggData(game))
}

/**
 * Fills in the BoardGameGeek "Best" player counts and weight from src/data/bgg.json,
 * which the "Refresh BGG data" GitHub Action writes. Values typed in the list above win.
 */
export function withBggData(game: Game, data: Record<string, BggGame> = bggData.games as Record<string, BggGame>): Game {
    const bgg = game.bggId ? data[String(game.bggId)] : undefined;
    if (!bgg) return game;
    return {
        ...game,
        bestPlayers: game.bestPlayers ?? (bgg.bestPlayers.length > 0 ? bgg.bestPlayers : undefined),
        weight: game.weight ?? bgg.weight ?? undefined,
    };
}
/**
 * Routes (relative to /game-library) that already have a dedicated page.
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
    /** Text typed in the title search; matches the title or subtitle, ignoring case and accents. */
    query?: string;
}

export const EMPTY_FILTERS: GameFilters = { players: null, maxDuration: null, tags: [], query: "" };

/** Lower case without accents, so "cafe" finds "Café". */
function normalise(text: string) {
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
}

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
        const query = normalise(filters.query ?? "");
        if (query !== "" && !normalise(`${game.title} ${game.subtitle ?? ""}`).includes(query)) {
            return false;
        }
        return true;
    });
}

/**
 * Game Library request slip: every filled-in field adds games instead of narrowing them
 * (André, 18 Dec). A game shows when it matches ANY field: the title text, the player count,
 * the time limit or one of the tags. With nothing filled in, every game shows.
 */
export function filterGamesInclusive(games: Game[], filters: GameFilters) {
    const query = normalise(filters.query ?? "");
    const active = query !== "" || filters.players !== null || filters.maxDuration !== null || filters.tags.length > 0;
    if (!active) return games;
    return games.filter(game =>
        (query !== "" && normalise(`${game.title} ${game.subtitle ?? ""}`).includes(query)) ||
        (filters.players !== null && !game.custom && filters.players >= game.minPlayers && filters.players <= game.maxPlayers) ||
        (filters.maxDuration !== null && !game.custom && game.averageDuration <= filters.maxDuration) ||
        game.tags.some(tag => filters.tags.includes(tag)));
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

export function formatPlayerRange(game: Game) {
    return game.minPlayers === game.maxPlayers
        ? `${game.minPlayers} ${game.minPlayers === 1 ? "player" : "players"}`
        : `${game.minPlayers}–${game.maxPlayers} players`;
}

/** "Best: 2" from the BGG community poll, or null when unknown. */
export function formatBestPlayers(game: Game) {
    return game.bestPlayers && game.bestPlayers.length > 0
        ? `Best: ${formatPlayerCounts(game.bestPlayers)}`
        : null;
}

export function formatPlayers(game: Game) {
    const best = formatBestPlayers(game);
    return best ? `${formatPlayerRange(game)} // ${best}` : formatPlayerRange(game);
}

export function getPlayerRange(games: Game[]) {
    return {
        min: Math.min(...games.map(game => game.minPlayers)),
        max: Math.max(...games.map(game => game.maxPlayers)),
    };
}

/*====== Game Picker ======*/

/** Coop/competitive switch on the Game Picker. "both" lets every game through. */
export type GameMode = "coop" | "both" | "comp";

/** Tags offered as buttons on the Game Picker; coop/competitive has its own switch. */
export const PICKER_TAGS = GAME_TAGS.filter(tag => tag !== "Cooperative" && tag !== "Competitive" && tag !== "Legacy");

/** BGG weight bands: light under 2, medium 2 to under 3, heavy 3 and up (out of 5). */
export type WeightBand = "any" | "light" | "medium" | "heavy";

export interface PickerFilters {
    players: number | null;
    maxDuration: number | null;
    mode: GameMode;
    weight: WeightBand;
    tags: GameTag[];
}

export const DEFAULT_PICKER_FILTERS: PickerFilters = { players: null, maxDuration: null, mode: "both", weight: "any", tags: [] };

/** The weight band a game falls in, or undefined when its weight is unknown. */
export function getWeightBand(game: Game): Exclude<WeightBand, "any"> | undefined {
    if (game.weight === undefined) return undefined;
    return game.weight < 2 ? "light" : game.weight < 3 ? "medium" : "heavy";
}

export function matchesWeight(game: Game, band: WeightBand) {
    if (band === "any") return true;
    // Without a known weight a game can't be placed in a band.
    if (game.weight === undefined) return false;
    if (band === "light") return game.weight < 2;
    if (band === "medium") return game.weight >= 2 && game.weight < 3;
    return game.weight >= 3;
}

export function matchesMode(game: Game, mode: GameMode) {
    if (mode === "coop") return game.tags.includes("Cooperative");
    if (mode === "comp") return game.tags.includes("Competitive");
    return true;
}

/**
 * How well a game fits the picker filters: one point per chosen tag it has,
 * plus one when the chosen player count is a BGG "Best" count.
 */
export function getMatchScore(game: Game, filters: PickerFilters) {
    let score = game.tags.filter(tag => filters.tags.includes(tag)).length;
    if (filters.players !== null && game.bestPlayers?.includes(filters.players)) {
        score += 1;
    }
    return score;
}

function fullTitle(game: Game) {
    return game.subtitle ? `${game.title}: ${game.subtitle}` : game.title;
}

/**
 * Games that pass the picker filters, best match first, then alphabetical.
 * Players, duration and mode must match, and a game needs every chosen tag
 * (unlike the library, where one tag is enough: André, 17 Dec 2026).
 */
export function pickGames(games: Game[], filters: PickerFilters) {
    return filterGames(games, { players: filters.players, maxDuration: filters.maxDuration, tags: [] })
        // Legacy games are played as a campaign you commit to, not picked for one night.
        .filter(game => !game.tags.includes("Legacy"))
        .filter(game => matchesMode(game, filters.mode))
        .filter(game => matchesWeight(game, filters.weight))
        .filter(game => filters.tags.every(tag => game.tags.includes(tag)))
        .map(game => ({ game, score: getMatchScore(game, filters) }))
        .sort((a, b) => b.score - a.score || fullTitle(a.game).localeCompare(fullTitle(b.game)))
        .map(({ game }) => game);
}

/** "Coop", "Comp", "Coop / Comp" for games that support both, or "" for neither. */
export function formatGameMode(game: Game) {
    const coop = game.tags.includes("Cooperative");
    const comp = game.tags.includes("Competitive");
    if (coop && comp) return "Coop / Comp";
    if (coop) return "Coop";
    if (comp) return "Comp";
    return "";
}

/** LEDs lit for the current match: progress through the results, at least one when there is a match. */
export function getLitLeds(position: number, total: number, ledCount: number) {
    if (total <= 0 || position <= 0) return 0;
    return Math.max(1, Math.round(position / total * ledCount));
}

/** True while every picker control is at its starting position ("neutral"): nothing is picked yet. */
export function isNeutral(filters: PickerFilters) {
    return filters.players === DEFAULT_PICKER_FILTERS.players
        && filters.maxDuration === DEFAULT_PICKER_FILTERS.maxDuration
        && filters.mode === DEFAULT_PICKER_FILTERS.mode
        && filters.weight === DEFAULT_PICKER_FILTERS.weight
        && filters.tags.length === 0;
}

/** A game's tags for the picker display; coop/competitive is shown separately. */
export function getDisplayTags(game: Game) {
    return game.tags.filter(tag => tag !== "Cooperative" && tag !== "Competitive");
}
