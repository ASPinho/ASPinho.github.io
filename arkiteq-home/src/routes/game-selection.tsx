import React, {useMemo, useState} from "react";
import DefaultLayout from "../components/layouts/default-layout";
import PageTitleBar from "../components/page-structure/page-title-bar";
import PageContent from "../components/page-structure/page-content";
import {useNavigate} from "react-router";
import GameCard from "../components/game-card";
import poweredByBgg from "../images/bgg/powered-by-bgg-reversed-rgb.svg";
import {
    EMPTY_FILTERS,
    filterGames,
    Game,
    GameFilters,
    GameTag,
    formatBestPlayers,
    formatPlayerRange,
    formatPlayers,
    getBggUrl,
    getGames,
    getPlayerRange,
    getUsedTags,
    hasGamePage,
    pickRandomGame
} from "../scripts/games";

const DURATION_OPTIONS = [15, 30, 45, 60];

function formatDetails(game: Game) {
    return `${formatPlayers(game)} // ~${game.averageDuration} min`;
}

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

function GameSelection () {

    const games = useMemo(() => getGames(), []);
    const tags = useMemo(() => getUsedTags(games), [games]);
    const playerRange = useMemo(() => getPlayerRange(games), [games]);
    const navigate = useNavigate();

    const [filters, setFilters] = useState<GameFilters>(EMPTY_FILTERS);
    const [picked, setPicked] = useState<Game | null>(null);

    const filteredGames = useMemo(() => filterGames(games, filters), [games, filters]);
    const hasActiveFilters = filters.players !== null || filters.maxDuration !== null || filters.tags.length > 0;

    const updateFilters = (changes: Partial<GameFilters>) => {
        const next = {...filters, ...changes};
        setFilters(next);
        // Drop the current pick if it no longer matches the filters.
        if (picked && !filterGames([picked], next).length) {
            setPicked(null);
        }
    };

    const toggleTag = (tag: GameTag) => {
        updateFilters({
            tags: filters.tags.includes(tag)
                ? filters.tags.filter(t => t !== tag)
                : [...filters.tags, tag]
        });
    };

    const pickForMe = () => {
        setPicked(pickRandomGame(filteredGames, picked));
        document.getElementById("page-content")?.scrollTo({top: 0, behavior: "smooth"});
    };

    const playerOptions = [];
    for (let i = playerRange.min; i <= playerRange.max; i++) {
        playerOptions.push(i);
    }

    return (
        <>
            <DefaultLayout pageTitle={"Game Picker"} hasBackNavigation={true}>
                <PageTitleBar title="Pick a game" subtitle="Filter the shelf or let fate decide">
                    <button
                        className="app-button"
                        onClick={pickForMe}
                        disabled={filteredGames.length === 0}>
                        Pick for me
                    </button>
                </PageTitleBar>
                <PageContent>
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
                                    <button className="link-button" onClick={() => { setFilters(EMPTY_FILTERS); }}>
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

                    {picked &&
                        <div className="game-pick retro-console" role="status">
                            <div>
                                <div className="game-pick__label">You're playing</div>
                                <div className="game-pick__title">{picked.title}</div>
                                <div>{formatDetails(picked)} // {picked.tags.join(", ")}</div>
                            </div>
                            <div className="game-pick__actions">
                                {hasGamePage(picked) &&
                                    <button className="app-button" onClick={() => navigate(picked.route)}>
                                        Open setup guide
                                    </button>}
                                {getBggUrl(picked) &&
                                    <a className="app-button app-button--secondary" href={getBggUrl(picked)!} target="_blank" rel="noreferrer">
                                        View on BGG
                                    </a>}
                                {filteredGames.length > 1 &&
                                    <button className="app-button app-button--secondary" onClick={pickForMe}>
                                        Pick again
                                    </button>}
                            </div>
                        </div>
                    }

                    {filteredGames.length === 0
                        ? <div className="game-filters__empty">
                            No games match these filters.{" "}
                            <button className="link-button" onClick={() => setFilters(EMPTY_FILTERS)}>Clear filters</button>
                          </div>
                        : <div className={"display-flex flex-row-wrap row-gap-l column-gap-xl"}>
                            {filteredGames.map(game => (
                                <GameCard
                                    key={game.route}
                                    label={game.title}
                                    details={<GameDetails game={game}/>}
                                    tags={game.tags}
                                    link={getBggUrl(game) ? {href: getBggUrl(game)!, label: "BGG ↗"} : undefined}
                                    highlighted={picked === game}
                                    disabled={!hasGamePage(game)}
                                    onclick={() => navigate(game.route)}/>
                            ))}
                          </div>
                    }
                    {/* Required by the BGG XML API terms: a legible "Powered by BGG" logo linking back to BGG. */}
                    <a className="powered-by-bgg" href="https://boardgamegeek.com" target="_blank" rel="noreferrer">
                        <img src={poweredByBgg} alt="Powered by BGG"/>
                    </a>
                </PageContent>
            </DefaultLayout>
        </>
    )
}

export default GameSelection
