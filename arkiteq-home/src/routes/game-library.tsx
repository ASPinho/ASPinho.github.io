import React, {useEffect, useMemo, useRef, useState} from "react";
import DefaultLayout from "../components/layouts/default-layout";
import {getProfile} from "../scripts/portfolio";
import poweredByBgg from "../images/bgg/powered-by-bgg-reversed-rgb.svg";
import "../styles/game-library.css";
import {
    EMPTY_FILTERS,
    filterGames,
    Game,
    GameFilters,
    GameTag,
    formatBestPlayers,
    formatPlayerRange,
    getBggUrl,
    getGames,
    getPlayerRange,
    getUsedTags,
    getWeightBand
} from "../scripts/games";

const DURATION_OPTIONS = [15, 30, 45, 60];

/** A steady "random" number from 0 to 1 per title, so each book keeps its height and tone between visits. */
function titleHash(text: string) {
    let hash = 7;
    for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0;
    return (hash % 1000) / 1000;
}

/** "12 games", or "1 game". */
function countLabel(count: number) {
    return `${count} ${count === 1 ? "game" : "games"}`;
}

/** One book on the shelf: only the title (and subtitle) on its spine. */
function Spine({game, onOpen}: {game: Game; onOpen(): void}) {
    const hash = titleHash(game.title + (game.subtitle ?? ""));
    const style = {"--spine-height": `${Math.round(78 + hash * 22)}%`} as React.CSSProperties;
    return (
        <button className={`library-spine library-spine--tone${Math.floor(hash * 3)}`} style={style} onClick={onOpen}
                aria-label={game.subtitle ? `${game.title}: ${game.subtitle}` : game.title}>
            <span className="library-spine__text" aria-hidden="true">
                <span className="library-spine__title">{game.title}</span>
                {game.subtitle && <span className="library-spine__subtitle">{game.subtitle}</span>}
            </span>
        </button>
    );
}

/** Closes on Escape and keeps focus inside while open; returns focus to what opened it. */
function Modal({label, className, onClose, children}: {label: string; className: string; onClose(): void; children: React.ReactNode}) {
    const ref = useRef<HTMLDivElement>(null);
    const closeRef = useRef(onClose);
    closeRef.current = onClose;
    useEffect(() => {
        const opener = document.activeElement as HTMLElement | null;
        const focusable = ref.current?.querySelector<HTMLElement>("input, button, a, select");
        focusable?.focus();
        const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") closeRef.current(); };
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("keydown", onKey);
            opener?.focus?.();
        };
    }, []);
    return (
        <div className="library-modal" onClick={onClose}>
            <div ref={ref} className={className} role="dialog" aria-modal="true" aria-label={label}
                 onClick={event => event.stopPropagation()}>
                {children}
            </div>
        </div>
    );
}

/** The short game detail, laid out as an open book: name on the left page, facts on the right. */
function OpenBook({game, onClose}: {game: Game; onClose(): void}) {
    const best = formatBestPlayers(game);
    const weight = getWeightBand(game);
    const bgg = getBggUrl(game);
    return (
        <Modal label={game.title} className="library-book" onClose={onClose}>
            <button className="library-close" onClick={onClose} aria-label="Close">×</button>
            <div className="library-book__page library-book__page--left">
                <h2 className="library-book__title">{game.title}</h2>
                {game.subtitle && <p className="library-book__subtitle">{game.subtitle}</p>}
                <p className="library-book__tags">{game.tags.join(" · ")}</p>
            </div>
            <div className="library-book__page library-book__page--right">
                <dl className="library-book__facts">
                    <dt>Players</dt><dd>{formatPlayerRange(game).replace(/ players?$/, "")}</dd>
                    {best && <><dt>Best</dt><dd>{best.replace("Best: ", "")}</dd></>}
                    <dt>Time</dt><dd>~{game.averageDuration} min</dd>
                    {weight && <><dt>Weight</dt><dd className="library-book__weight">{weight}</dd></>}
                </dl>
                {bgg && <a className="library-book__bgg" href={bgg} target="_blank" rel="noreferrer">BGG ↗</a>}
            </div>
        </Modal>
    );
}

/** The filters, styled as a library request slip. Filters apply as you fill them in. */
function RequestSlip({games, filters, tags, playerOptions, matches, onChange, onClear, onClose}: {
    games: Game[]; filters: GameFilters; tags: GameTag[]; playerOptions: number[]; matches: number;
    onChange(changes: Partial<GameFilters>): void; onClear(): void; onClose(): void;
}) {
    // Like the Game Picker: a choice that would leave no games is greyed out and can't be picked.
    // The current choice always stays available, so it can be undone.
    const wouldMatch = (changes: Partial<GameFilters>) => filterGames(games, {...filters, ...changes}).length > 0;
    const toggleTag = (tag: GameTag) => onChange({
        tags: filters.tags.includes(tag) ? filters.tags.filter(t => t !== tag) : [...filters.tags, tag]
    });
    return (
        <Modal label="Request slip" className="library-slip" onClose={onClose}>
            <button className="library-close" onClick={onClose} aria-label="Close">×</button>
            <header className="library-slip__header">
                <h2 className="library-slip__heading">Request slip</h2>
                <p className="library-slip__note">Fill in what you are looking for.</p>
            </header>
            <label className="library-slip__field">
                <span>Title</span>
                <input type="search" value={filters.query ?? ""} placeholder="any"
                       onChange={e => onChange({query: e.target.value})}/>
            </label>
            <div className="library-slip__row">
                <label className="library-slip__field">
                    <span>Players</span>
                    <select value={filters.players ?? ""}
                            onChange={e => onChange({players: e.target.value === "" ? null : Number(e.target.value)})}>
                        <option value="">any</option>
                        {playerOptions.map(n => <option key={n} value={n}
                            disabled={filters.players !== n && !wouldMatch({players: n})}>{n}</option>)}
                    </select>
                </label>
                <label className="library-slip__field">
                    <span>Time</span>
                    <select value={filters.maxDuration ?? ""}
                            onChange={e => onChange({maxDuration: e.target.value === "" ? null : Number(e.target.value)})}>
                        <option value="">any</option>
                        {DURATION_OPTIONS.map(d => <option key={d} value={d}
                            disabled={filters.maxDuration !== d && !wouldMatch({maxDuration: d})}>≤ {d} min</option>)}
                    </select>
                </label>
            </div>
            <fieldset className="library-slip__tags">
                <legend>Kind (any of)</legend>
                {tags.map(tag => {
                    const checked = filters.tags.includes(tag);
                    // Tags are "any of": a tag no game has (with the other choices) adds nothing.
                    const disabled = !checked && !wouldMatch({tags: [tag]});
                    return (
                    <label key={tag} className={"library-slip__check" + (disabled ? " is-disabled" : "")}>
                        <input type="checkbox" checked={checked} disabled={disabled} onChange={() => toggleTag(tag)}/>
                        <span>{tag}</span>
                    </label>
                    );
                })}
            </fieldset>
            <div className="library-slip__footer">
                <span className="library-slip__count">{countLabel(matches)}</span>
                <button className="library-slip__clear" onClick={onClear}>Clear</button>
                <button className="library-slip__done" onClick={onClose}>Done</button>
            </div>
        </Modal>
    );
}

function GameLibrary () {

    const games = useMemo(() => getGames(), []);
    const tags = useMemo(() => getUsedTags(games), [games]);
    const playerRange = useMemo(() => getPlayerRange(games), [games]);

    const [filters, setFilters] = useState<GameFilters>(EMPTY_FILTERS);
    const [openGame, setOpenGame] = useState<Game | null>(null);
    const [slipOpen, setSlipOpen] = useState(false);

    const filteredGames = useMemo(() => filterGames(games, filters), [games, filters]);
    const activeCount = (filters.players !== null ? 1 : 0) + (filters.maxDuration !== null ? 1 : 0)
        + filters.tags.length + ((filters.query ?? "").trim() !== "" ? 1 : 0);

    const playerOptions = [];
    for (let i = playerRange.min; i <= playerRange.max; i++) {
        playerOptions.push(i);
    }

    return (
        <DefaultLayout pageTitle={"Game Library"} hasBackNavigation={true}>
            <div className="game-library">
                <div className="library-bar">
                    <span className="library-bar__count">{countLabel(filteredGames.length)}</span>
                    <button className={"library-bar__request" + (activeCount > 0 ? " is-active" : "")}
                            onClick={() => setSlipOpen(true)}
                            aria-label={activeCount > 0 ? `Find a game (${activeCount} active)` : "Find a game"}>
                        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                            <circle cx="7.5" cy="7.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="2"/>
                            <path d="M11.5 11.5L16 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        </svg>
                        {activeCount > 0 && <span className="library-bar__badge" aria-hidden="true">{activeCount}</span>}
                    </button>
                </div>

                <div className="game-library__list">
                    {filteredGames.length === 0
                        ? <div className="library-empty">
                            No games match this request.{" "}
                            <button className="link-button" onClick={() => setFilters(EMPTY_FILTERS)}>Clear it</button>
                          </div>
                        : <div className="library-shelf" aria-label="Games">
                            {filteredGames.map(game => (
                                <div className="library-slot" key={game.route}>
                                    <Spine game={game} onOpen={() => setOpenGame(game)}/>
                                </div>
                            ))}
                          </div>
                    }
                </div>

                {/* Required by the BGG XML API terms: a legible "Powered by BGG" logo linking back to BGG. */}
                <footer className="game-library__footer">
                    <span>© {new Date().getFullYear()} {getProfile().name}</span>
                    <a className="powered-by-bgg" href="https://boardgamegeek.com" target="_blank" rel="noreferrer">
                        <img src={poweredByBgg} alt="Powered by BGG"/>
                    </a>
                </footer>
            </div>

            {openGame && <OpenBook game={openGame} onClose={() => setOpenGame(null)}/>}
            {slipOpen &&
                <RequestSlip games={games} filters={filters} tags={tags} playerOptions={playerOptions}
                             matches={filteredGames.length}
                             onChange={changes => setFilters({...filters, ...changes})}
                             onClear={() => setFilters(EMPTY_FILTERS)}
                             onClose={() => setSlipOpen(false)}/>}
        </DefaultLayout>
    )
}

export default GameLibrary
