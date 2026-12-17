import React, {useMemo, useState} from "react";
import DefaultLayout from "../components/layouts/default-layout";
import {useNavigate} from "react-router";
import GameCard from "../components/game-card";
import {getProfile} from "../scripts/portfolio";
import poweredByBgg from "../images/bgg/powered-by-bgg-reversed-rgb.svg";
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
    hasGamePage
} from "../scripts/games";

const DURATION_OPTIONS = [15, 30, 45, 60];

/** Retro separator between details, shown dimmer than the text. */
function Sep() {
    return <> <span className="detail-sep" aria-hidden="true">//</span> </>;
}

/** Card details: player range, the BGG "Best" count highlighted, and duration. */
function GameDetails({game}: {game: Game}) {
    const best = formatBestPlayers(game);
    return (
        <>
            <span className="game-card__nowrap">{formatPlayerRange(game)}</span>
            {best && <><Sep/><span className="game-card__nowrap game-card__best">{best}</span></>}
            <Sep/><span className="game-card__nowrap">~{game.averageDuration} min</span>
        </>
    );
}

function GameLibrary () {

    const games = useMemo(() => getGames(), []);
    const tags = useMemo(() => getUsedTags(games), [games]);
    const playerRange = useMemo(() => getPlayerRange(games), [games]);
    const navigate = useNavigate();

    const [filters, setFilters] = useState<GameFilters>(EMPTY_FILTERS);

    const filteredGames = useMemo(() => filterGames(games, filters), [games, filters]);
    const hasActiveFilters = filters.players !== null || filters.maxDuration !== null || filters.tags.length > 0;

    const updateFilters = (changes: Partial<GameFilters>) => setFilters({...filters, ...changes});

    const toggleTag = (tag: GameTag) => {
        updateFilters({
            tags: filters.tags.includes(tag)
                ? filters.tags.filter(t => t !== tag)
                : [...filters.tags, tag]
        });
    };

    const playerOptions = [];
    for (let i = playerRange.min; i <= playerRange.max; i++) {
        playerOptions.push(i);
    }

    return (
        <DefaultLayout pageTitle={"Game Library"} hasBackNavigation={true}>
            {/* Filters and footer stay put; only the list scrolls. */}
            <div className="game-library">
                <div className="game-filters retro-console" aria-label="Game filters">
                    <div className="game-filters__row">
                        <label className="game-filters__field">
                            <span>Players</span>
                            <select
                                value={filters.players ?? ""}
                                onChange={e => updateFilters({players: e.target.value === "" ? null : Number(e.target.value)})}>
                                <option value="">Any</option>
                                {playerOptions.map(n => <option key={n} value={n}>{n}</option>)}
                            </select>
                        </label>
                        <label className="game-filters__field">
                            <span>Duration</span>
                            <select
                                value={filters.maxDuration ?? ""}
                                onChange={e => updateFilters({maxDuration: e.target.value === "" ? null : Number(e.target.value)})}>
                                <option value="">Any</option>
                                {DURATION_OPTIONS.map(d => <option key={d} value={d}>Up to {d} min</option>)}
                            </select>
                        </label>
                        <div className="game-filters__summary">
                            {filteredGames.length} of {games.length} games
                            {hasActiveFilters &&
                                <button className="link-button" onClick={() => setFilters(EMPTY_FILTERS)}>
                                    Clear filters
                                </button>}
                        </div>
                    </div>
                    <div className="game-filters__genres" role="group" aria-label="Tags">
                        {tags.map(tag => (
                            <button
                                key={tag}
                                className={"genre-chip" + (filters.tags.includes(tag) ? " is-active" : "")}
                                aria-pressed={filters.tags.includes(tag)}
                                onClick={() => toggleTag(tag)}>
                                {tag}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="game-library__list">
                    {filteredGames.length === 0
                        ? <div className="game-filters__empty">
                            No games match these filters.{" "}
                            <button className="link-button" onClick={() => setFilters(EMPTY_FILTERS)}>Clear filters</button>
                          </div>
                        : <div className="game-library__grid">
                            {filteredGames.map(game => (
                                <GameCard
                                    key={game.route}
                                    label={game.title}
                                    subtitle={game.subtitle}
                                    details={<GameDetails game={game}/>}
                                    tags={game.tags}
                                    link={getBggUrl(game) ? {href: getBggUrl(game)!, label: "BGG ↗"} : undefined}
                                    disabled={!hasGamePage(game)}
                                    onclick={() => navigate(game.route)}/>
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
        </DefaultLayout>
    )
}

export default GameLibrary
