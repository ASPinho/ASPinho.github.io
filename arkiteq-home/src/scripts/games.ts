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

    // Rebuilt from André's shelves (17 Dec 2026). Expansions that need a base game are left out,
    // except Ticket to Ride: Japan, which plays as its own variant.
    const games : Game[] = [
        {title: "The Lord of the Rings: Fate of the Fellowship", tags: ["Cooperative"], averageDuration: 90, minPlayers: 1, maxPlayers: 5, route: "fate-of-the-fellowship"},
        {title: "The Hobbit: There and Back Again", tags: ["Competitive", "Victory point win"], averageDuration: 45, minPlayers: 1, maxPlayers: 4, route: "hobbit-there-and-back-again"},
        {title: "The Lord of the Rings: The Card Game", tags: ["Cooperative", "Card Game", "Campaign"], averageDuration: 90, minPlayers: 1, maxPlayers: 4, route: "lotr-lcg"},
        {title: "The Lord of the Rings: Duel for Middle-earth", tags: ["Competitive"], averageDuration: 30, minPlayers: 2, maxPlayers: 2, route: "lotr-duel"},
        {title: "The Fellowship of the Ring: Trick-Taking Game", tags: ["Cooperative", "Card Game", "Campaign"], averageDuration: 20, minPlayers: 1, maxPlayers: 4, route: "fellowship-trick-taking"},
        {title: "The Two Towers: Trick-Taking Game", tags: ["Cooperative", "Card Game", "Campaign"], averageDuration: 20, minPlayers: 1, maxPlayers: 4, route: "two-towers-trick-taking"},
        {title: "Gloomhaven", tags: ["Cooperative", "Campaign"], averageDuration: 120, minPlayers: 1, maxPlayers: 4, route: "gloomhaven"},
        {title: "Frosthaven", tags: ["Cooperative", "Campaign"], averageDuration: 120, minPlayers: 1, maxPlayers: 4, route: "frosthaven"},
        {title: "Gloomhaven: Buttons & Bugs", tags: ["Campaign"], averageDuration: 30, minPlayers: 1, maxPlayers: 1, route: "gloomhaven-buttons-and-bugs"},
        {title: "Gloomhaven: Pub Crawlers", tags: [], averageDuration: 20, minPlayers: 1, maxPlayers: 1, route: "gloomhaven-pub-crawlers"},
        {title: "Mage Knight", tags: ["Competitive", "Victory point win"], averageDuration: 180, minPlayers: 1, maxPlayers: 4, route: "mage-knight"},
        {title: "Earthborne Rangers", tags: ["Cooperative", "Card Game", "Campaign"], averageDuration: 90, minPlayers: 1, maxPlayers: 4, route: "earthborne-rangers"},
        {title: "Spirit Island", tags: ["Cooperative"], averageDuration: 120, minPlayers: 1, maxPlayers: 4, route: "spirit-island"},
        {title: "Pandemic Legacy: Season 1", tags: ["Cooperative", "Campaign"], averageDuration: 60, minPlayers: 2, maxPlayers: 4, route: "pandemic-legacy-s1"},
        {title: "Vantage", tags: ["Cooperative"], averageDuration: 150, minPlayers: 1, maxPlayers: 6, route: "vantage"},
        {title: "Scythe", tags: ["Competitive", "Victory point win"], averageDuration: 115, minPlayers: 1, maxPlayers: 5, route: "scythe"},
        {title: "The Siege of Runedar", tags: ["Cooperative"], averageDuration: 60, minPlayers: 1, maxPlayers: 4, route: "siege-of-runedar"},
        {title: "Sherlock Holmes Consulting Detective: The Thames Murders", tags: ["Cooperative", "Deduction"], averageDuration: 90, minPlayers: 1, maxPlayers: 8, route: "sherlock-holmes-thames-murders"},
        {title: "Leviathan Wilds", tags: ["Cooperative"], averageDuration: 60, minPlayers: 1, maxPlayers: 4, route: "leviathan-wilds"},
        {title: "A Gest of Robin Hood", tags: ["Competitive"], averageDuration: 90, minPlayers: 1, maxPlayers: 2, route: "gest-of-robin-hood"},
        {title: "World of Warcraft: Wrath of the Lich King", tags: ["Cooperative"], averageDuration: 75, minPlayers: 1, maxPlayers: 5, route: "wow-wrath-of-the-lich-king"},
        {title: "Earth", tags: ["Competitive", "Victory point win", "Card Game"], averageDuration: 70, minPlayers: 1, maxPlayers: 5, route: "earth"},
        {title: "Terraforming Mars: Ares Expedition", tags: ["Competitive", "Victory point win", "Card Game"], averageDuration: 60, minPlayers: 1, maxPlayers: 4, route: "terraforming-mars-ares"},
        {title: "Wyrmspan", tags: ["Competitive", "Victory point win", "Card Game"], averageDuration: 90, minPlayers: 1, maxPlayers: 5, route: "wyrmspan"},
        {title: "Libertalia: Winds of Galecrest", tags: ["Competitive", "Victory point win", "Card Game"], averageDuration: 60, minPlayers: 1, maxPlayers: 6, route: "libertalia"},
        {title: "Flamecraft", tags: ["Competitive", "Victory point win"], averageDuration: 60, minPlayers: 1, maxPlayers: 5, route: "flamecraft"},
        {title: "The Quest for El Dorado", tags: ["Competitive"], averageDuration: 60, minPlayers: 2, maxPlayers: 4, route: "quest-for-el-dorado"},
        {title: "Downforce", tags: ["Competitive"], averageDuration: 30, minPlayers: 2, maxPlayers: 6, route: "downforce"},
        {title: "Harmonies", tags: ["Competitive", "Victory point win"], averageDuration: 40, minPlayers: 1, maxPlayers: 4, route: "harmonies"},
        {title: "Rolling Realms", tags: ["Competitive", "Victory point win"], averageDuration: 30, minPlayers: 1, maxPlayers: 6, route: "rolling-realms"},
        {title: "Let's Go! To Japan", tags: ["Competitive", "Victory point win", "Card Game"], averageDuration: 60, minPlayers: 1, maxPlayers: 4, route: "lets-go-to-japan"},
        {title: "Living Forest", tags: ["Competitive"], averageDuration: 40, minPlayers: 1, maxPlayers: 4, route: "living-forest"},
        {title: "Stardew Valley: The Board Game", tags: ["Cooperative"], averageDuration: 90, minPlayers: 1, maxPlayers: 4, route: "stardew-valley"},
        {title: "Dorfromantik: The Board Game", tags: ["Cooperative", "Campaign"], averageDuration: 45, minPlayers: 1, maxPlayers: 6, route: "dorfromantik"},
        {title: "Arraial", tags: ["Competitive", "Victory point win"], averageDuration: 40, minPlayers: 1, maxPlayers: 4, route: "arraial"},
        {title: "Deckers", tags: ["Cooperative", "Card Game"], averageDuration: 90, minPlayers: 1, maxPlayers: 4, route: "deckers"},
        {title: "Dungeon Crawler Carl: Unstoppable", tags: ["Cooperative", "Card Game"], averageDuration: 60, minPlayers: 1, maxPlayers: 4, route: "dcc-unstoppable"},
        {title: "Kinfire Delve: Scorn's Stockade", tags: ["Cooperative", "Card Game"], averageDuration: 60, minPlayers: 1, maxPlayers: 2, route: "kinfire-delve-scorns-stockade"},
        {title: "Ticket to Ride: Europe", tags: ["Competitive", "Victory point win"], averageDuration: 60, minPlayers: 2, maxPlayers: 5, route: "ttr-europe"},
        {title: "Ticket to Ride: Amsterdam", tags: ["Competitive", "Victory point win"], averageDuration: 15, minPlayers: 2, maxPlayers: 4, route: "ttr-amsterdam"},
        {title: "Ticket to Ride Legacy: Legends of the West", tags: ["Competitive", "Victory point win", "Campaign"], averageDuration: 75, minPlayers: 2, maxPlayers: 5, route: "ttr-legends-of-the-west"},
        {title: "Ticket to Ride: Japan", tags: ["Competitive", "Victory point win"], averageDuration: 60, minPlayers: 2, maxPlayers: 5, route: "ttr-japan"},
        {title: "The Crew: Journey to the Ends of the Earth", tags: ["Cooperative", "Card Game", "Campaign"], averageDuration: 20, minPlayers: 3, maxPlayers: 5, route: "the-crew-ends-of-the-earth"},
        {title: "Night of the Ninja", tags: ["Competitive", "Bluffing", "Deduction", "Party"], averageDuration: 20, minPlayers: 4, maxPlayers: 11, route: "night-of-the-ninja"},
        {title: "Splendor Duel", tags: ["Competitive", "Victory point win"], averageDuration: 30, minPlayers: 2, maxPlayers: 2, route: "splendor-duel"},
        {title: "Trio", tags: ["Competitive", "Card Game", "Party"], averageDuration: 15, minPlayers: 3, maxPlayers: 6, route: "trio"},
        {title: "Patchwork", tags: ["Competitive", "Victory point win"], averageDuration: 30, minPlayers: 2, maxPlayers: 2, route: "patchwork"},
        {title: "Ten", tags: ["Competitive", "Card Game"], averageDuration: 30, minPlayers: 1, maxPlayers: 5, route: "ten"},
        {title: "Sail", tags: ["Cooperative", "Card Game"], averageDuration: 30, minPlayers: 2, maxPlayers: 2, route: "sail"},
        {title: "Tiny Epic Dungeons", tags: ["Cooperative"], averageDuration: 60, minPlayers: 1, maxPlayers: 4, route: "tiny-epic-dungeons"},
        {title: "Tiny Epic Mechs", tags: ["Competitive", "Victory point win"], averageDuration: 45, minPlayers: 1, maxPlayers: 4, route: "tiny-epic-mechs"},
        {title: "Tiny Epic Zombies", tags: ["Cooperative"], averageDuration: 45, minPlayers: 1, maxPlayers: 5, route: "tiny-epic-zombies"},
        {title: "Sky Team", tags: ["Cooperative"], averageDuration: 20, minPlayers: 2, maxPlayers: 2, route: "sky-team"},
        {title: "Exploding Kittens", tags: ["Competitive", "Card Game", "Party"], averageDuration: 15, minPlayers: 2, maxPlayers: 10, route: "ek"},
        {title: "Skull", tags: ["Competitive", "Bluffing", "Party"], averageDuration: 30, minPlayers: 3, maxPlayers: 6, route: "skull"},
        {title: "Century Golem: Eastern Mountains", tags: ["Competitive", "Victory point win"], averageDuration: 45, minPlayers: 2, maxPlayers: 4, route: "century-golem-2"},
        {title: "5 Minute Dungeon", tags: ["Cooperative", "Card Game"], averageDuration: 30, minPlayers: 2, maxPlayers: 5, route: "5-minute-dungeon"},
        {title: "Here To Slay", tags: ["Competitive", "Card Game"], averageDuration: 45, minPlayers: 2, maxPlayers: 6, route: "here-to-slay"},
        {title: "Unstable Unicorns", tags: ["Competitive", "Card Game"], averageDuration: 30, minPlayers: 2, maxPlayers: 8, route: "unstable-unicorns"},
        {title: "Mantis", tags: ["Competitive", "Card Game", "Party"], averageDuration: 20, minPlayers: 2, maxPlayers: 6, route: "mantis"},
        {title: "Santa Cookie Elf Candy Snowman", tags: ["Competitive", "Card Game", "Party"], averageDuration: 30, minPlayers: 3, maxPlayers: 8, route: "santa-cookie-elf-candy-snowman"},
        {title: "Skyjo", tags: ["Competitive", "Card Game", "Party"], averageDuration: 30, minPlayers: 2, maxPlayers: 8, route: "skyjo"},
        {title: "Virus", tags: ["Competitive", "Card Game", "Party"], averageDuration: 20, minPlayers: 2, maxPlayers: 6, route: "virus"},
        {title: "Panic Lab", tags: ["Competitive", "Party"], averageDuration: 30, minPlayers: 2, maxPlayers: 10, route: "panic-lab"},
        {title: "Sherlock", tags: ["Cooperative", "Card Game", "Deduction"], averageDuration: 30, minPlayers: 2, maxPlayers: 10, route: "sherlock"},
        {title: "Secret Code", tags: ["Competitive", "Deduction", "Party"], averageDuration: 45, minPlayers: 4, maxPlayers: 8, route: "secret-code"},
    ];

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
