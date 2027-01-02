import React, {useCallback, useLayoutEffect, useRef, useState} from "react";
import {
    craftCubes,
    Difficulty,
    DIFFICULTY_NAMES,
    endDay,
    Game,
    getDifficulty,
    getPower,
    grindCubes,
    grindDifficulty,
    hasCraft,
    hasGather,
    knownRecipes,
    nextTrack,
    PlanSummary,
    questCubes,
    questDifficulty,
    summarize,
} from "./engine";
import {ICONS} from "./art";
import {hasUpgrade} from "./bag-screen";
import {MAPS, SquareKind} from "./maps";
import {Open, Popup, squareQuests} from "./popups";
import {controlText, Cube, difficultyClass, Icon, Lights} from "./ui";
import {CUBES_PER_DAY, CUBES_PER_HOUR, GATHER, Subzone, TRACK, ZONES} from "./values";

interface Square {
    key: string;
    sub: string;
    kind: SquareKind;
    label: [string, string?];
    icon: string;
    planned: number;
    difficulty: Difficulty | null;
    locked: boolean;
    /** Not enough cubes left for it. */
    short: boolean;
}

function questSquare(game: Game, plan: PlanSummary, sub: string, kind: "main" | "side"): Square | null {
    const quests = squareQuests(game, plan, sub, kind);
    if (!quests.length) return null;
    const planned = quests.filter(quest => plan.quests.includes(quest.id));
    const free = quests.filter(quest => !planned.includes(quest));
    const ready = free.filter(quest => quest.power <= getPower(game));
    const locked = !planned.length && !ready.length;
    const shown = planned[0] ?? ready[0] ?? free[0];
    return {
        key: `${sub}:${kind}`, sub, kind, planned: planned.length, locked,
        label: locked ? [`Pow ${Math.min(...free.map(quest => quest.power))}`] : [kind === "main" ? "Main" : "Side", "quest"],
        icon: locked ? ICONS.locked : ICONS.quest,
        difficulty: locked ? null : questDifficulty(game, shown.id),
        short: !planned.length && ready.length > 0 && ready.every(quest => questCubes(game, quest.id) > plan.cubesLeft),
    };
}

function subzoneSquares(game: Game, plan: PlanSummary, sub: Subzone): Square[] {
    const count = (kind: string) => game.plan.filter(action => "sub" in action && action.type === kind && action.sub === sub.id).length;
    const squares = [questSquare(game, plan, sub.id, "main"), questSquare(game, plan, sub.id, "side")];
    const fights = count("grind");
    squares.push({
        key: `${sub.id}:grind`, sub: sub.id, kind: "grind", label: ["Grind"], icon: ICONS.grind, planned: fights, locked: false,
        difficulty: grindDifficulty(game, sub.id), short: !fights && grindCubes(game, sub.id) > plan.cubesLeft,
    });
    if (sub.material && hasGather(game)) {
        const trips = count("gather");
        const closed = game.lost[sub.id];
        squares.push({
            key: `${sub.id}:gather`, sub: sub.id, kind: "gather", label: [closed ? "Closed" : "Gather"],
            icon: closed ? ICONS.locked : ICONS[sub.material], planned: trips, locked: closed, difficulty: null,
            short: !closed && !trips && GATHER.cubes > plan.cubesLeft,
        });
    }
    return squares.filter(square => square !== null);
}

function craftSquare(game: Game, plan: PlanSummary): Square {
    const planned = game.plan.filter(action => action.type === "craft").length;
    const recipes = knownRecipes(game);
    return {
        key: "village:craft", sub: "village", kind: "craft", label: ["Craft"], icon: ICONS.craft, planned, locked: false,
        difficulty: recipes.length ? getDifficulty(Math.max(...recipes.map(recipe => recipe.level)), game.professionLevel) : null,
        short: !planned && recipes.length > 0 && recipes.every(recipe => craftCubes(game, recipe.id) > plan.cubesLeft),
    };
}

function Arrow({down}: {down: boolean}) {
    return (
        <svg viewBox="0 0 7 7" shapeRendering="crispEdges" aria-hidden="true" style={down ? {rotate: "180deg"} : undefined}>
            <path d="M3 0h1v1h1v1h1v1h1v1H5v3H2V4H0V3h1V2h1V1h1z" fill="#ffd24a"/>
        </svg>
    );
}

interface MapScreenProps {
    game: Game;
    update: (change: (game: Game) => Game) => void;
    onBag: () => void;
    onShop: () => void;
}

/** The zone seen from above, with a square for each action and the cubes of the day. */
export function MapScreen({game, update, onBag, onShop}: MapScreenProps) {
    const plan = summarize(game);
    const zone = ZONES[plan.zone];
    const map = MAPS[plan.zone];
    const [open, setOpen] = useState<Open | null>(null);
    const [sure, setSure] = useState(false);
    const close = useCallback(() => setOpen(null), []);
    const mapRef = useRef<HTMLElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const lensRef = useRef<SVGPathElement>(null);

    const squares = zone.subzones.flatMap(sub => subzoneSquares(game, plan, sub));
    if (map.squares["village:craft"] && hasCraft(game)) squares.push(craftSquare(game, plan));
    const openKey = !open ? "" : "travel" in open ? `exit-${open.travel}` : `${open.sub}:${open.kind}`;

    // The pop-up goes below or above its square, where it fits, joined to it like a lens.
    useLayoutEffect(() => {
        const panel = panelRef.current;
        const square = mapRef.current?.querySelector<HTMLElement>(`[data-key="${openKey}"]`);
        if (!panel || !square || !mapRef.current) return;
        const height = mapRef.current.clientHeight;
        const top = square.offsetTop;
        const bottom = top + square.offsetHeight;
        // When it is slightly too tall for both sides, its picture shrinks to fit the larger one. Rows are never cut for it.
        const space = Math.max(height - bottom - 22, top - 26);
        panel.style.maxHeight = "";
        if (panel.offsetHeight > space && panel.offsetHeight - space <= 42) panel.style.maxHeight = `${space}px`;
        const below = bottom + 16;
        const above = top - panel.offsetHeight - 20;
        const room = height - panel.offsetHeight - 6;
        const y = below <= room ? below : above >= 6 ? above : Math.max(6, top > height / 2 ? 6 : room);
        panel.style.top = `${y}px`;
        const left = square.offsetLeft - square.offsetWidth / 2;
        const right = left + square.offsetWidth;
        const [pl, pr, pt, pb] = [panel.offsetLeft + 2, panel.offsetLeft + panel.offsetWidth - 2, y, y + panel.offsetHeight];
        lensRef.current?.setAttribute("d", pt >= bottom ? `M${left - 4} ${top - 4}L${pl} ${pt}H${pr}L${right + 4} ${top - 4}Z`
            : pb <= top ? `M${left - 4} ${bottom + 4}L${pl} ${pb}H${pr}L${right + 4} ${bottom + 4}Z` : "");
    });

    const end = () => {
        if (plan.cubesLeft > 0 && !sure) return setSure(true);
        update(now => endDay(now));
    };

    return <>
        <main className="exo-map" ref={mapRef} aria-label={zone.name}>
            <img className="exo-map-image" src={map.image} alt=""/>
            {squares.map(square => {
                const spot = map.squares[square.key];
                const classes = ["exo-square", square.planned && "on", square.locked && "locked", square.short && "short", square.label[1] && "two",
                    openKey === square.key && "open", !square.short && difficultyClass(square.difficulty)];
                const subName = zone.subzones.find(sub => sub.id === square.sub)?.name ?? "Village";
                return (
                    <button type="button" key={square.key} data-key={square.key} className={classes.filter(Boolean).join(" ")}
                            style={{left: `${spot.x}%`, top: `${spot.y}%`}} disabled={square.short}
                            aria-label={[`${subName}: ${square.label.filter(Boolean).join(" ")}`,
                                square.difficulty !== null && DIFFICULTY_NAMES[square.difficulty], square.planned > 0 && "planned"].filter(Boolean).join(", ")}
                            onClick={() => { setSure(false); setOpen({sub: square.sub, kind: square.kind}); }}>
                        <Icon src={square.icon}/>
                        <small>{square.label[0]}{square.label[1] && <><br/>{square.label[1]}</>}</small>
                    </button>
                );
            })}
            {zone.subzones.map(sub => {
                const contested = sub.id in game.track;
                const secure = game.secure.includes(sub.id);
                const next = contested ? nextTrack(game, sub.id, plan.touched) : 0;
                const bad = contested && !secure && next >= TRACK.end;
                const difficulty = getDifficulty(sub.level, game.level);
                return (
                    <div key={sub.id} role="group" aria-label={`${sub.name}, ${DIFFICULTY_NAMES[difficulty]}`}
                         className={`exo-plate ${difficultyClass(difficulty)} ${bad ? "bad" : ""}`} style={{left: `${map.plates[sub.id].x}%`, top: `${map.plates[sub.id].y}%`}}>
                        <p><b>{sub.name}</b></p>
                        {contested && <p>{secure ? <><Lights track={TRACK.start}/><em>Safe</em></>
                            : <><Lights track={game.track[sub.id]} next={next}/><em>{controlText(game.track[sub.id], next, game.lost[sub.id])}</em></>}</p>}
                    </div>
                );
            })}
            {map.exits.filter(exit => exit.zone <= game.zoneMax).map(exit =>
                <button type="button" key={exit.zone} data-key={`exit-${exit.zone}`} className="exo-exit"
                        style={{left: `${exit.x}%`, top: `${exit.y}%`}} onClick={() => setOpen({travel: exit.zone})}>
                    <Arrow down={exit.zone > plan.zone}/>{ZONES[exit.zone].name}
                </button>)}
            {open && <>
                <div className="exo-veil" onClick={close}/>
                <svg className="exo-lens" aria-hidden="true"><path ref={lensRef}/></svg>
                <Popup key={openKey} game={game} open={open} update={update} onClose={close} panelRef={panelRef}/>
            </>}
        </main>
        <section className="exo-panel exo-tray">
            <p><b>{plan.cubesLeft} {plan.cubesLeft === 1 ? "cube" : "cubes"} left</b><span>{plan.cubesLeft / CUBES_PER_HOUR} of {CUBES_PER_DAY / CUBES_PER_HOUR} hours</span></p>
            <div aria-hidden="true">
                {Array.from({length: CUBES_PER_DAY / CUBES_PER_HOUR}, (_, hour) =>
                    <span key={hour}>{Array.from({length: CUBES_PER_HOUR}, (_, i) => <Cube key={i} full={hour * CUBES_PER_HOUR + i < plan.cubesLeft}/>)}</span>)}
            </div>
        </section>
        <nav className={`exo-actions ${open ? "dim" : ""}`}>
            <button type="button" className={`exo-button ${hasUpgrade(game) ? "exo-button--new" : ""}`} onClick={onBag}><Icon src={ICONS.bag}/>Bag</button>
            <button type="button" className="exo-button exo-button--go" disabled={!!open} onClick={end} onBlur={() => setSure(false)}>
                {sure ? `${plan.cubesLeft} left. End?` : "End day"}
            </button>
            <button type="button" className="exo-button" onClick={onShop}><Icon src={ICONS.shop}/>Shop</button>
        </nav>
    </>;
}
