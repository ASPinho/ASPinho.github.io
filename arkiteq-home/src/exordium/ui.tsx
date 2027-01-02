import React from "react";
import {controlLights, Difficulty, DIFFICULTY_NAMES, getPower, MAX_LIGHTS, PlanSummary, Game, xpForLevel} from "./engine";

const TOP = "M12 1.5 21.5 6.8 12 12 2.5 6.8Z";
const LEFT = "M2.5 6.8 12 12V22.5L2.5 17.2Z";
const RIGHT = "M21.5 6.8 12 12V22.5L21.5 17.2Z";
const OUTLINE = "M12 1.5 21.5 6.8V17.2L12 22.5 2.5 17.2V6.8Z";

/** A cube, or the dashed shape of one where a cube can go. */
export function Cube({full}: {full: boolean}) {
    return (
        <svg className={`exo-cube ${full ? "exo-cube--full" : ""}`} viewBox="0 0 24 24" aria-hidden="true">
            {full
                ? <><path d={TOP} fill="#e9ffb8"/><path d={LEFT} fill="#BDFF3F"/><path d={RIGHT} fill="#6fae22"/></>
                : <>
                    <path d={OUTLINE} fill="#0214108c"/>
                    <path d={`${OUTLINE}M2.5 6.8 12 12 21.5 6.8M12 12V22.5`} fill="none" stroke="#63c07e" strokeWidth="1.3"
                          strokeDasharray="2.2 1.7" strokeLinejoin="round"/>
                </>}
        </svg>
    );
}

export function Cubes({count, full}: {count: number; full: boolean}) {
    const size = count <= 4 ? "l" : count <= 6 ? "m" : "s";
    return <span className={`exo-cubes exo-cubes--${size}`}>{Array.from({length: count}, (_, i) => <Cube key={i} full={full}/>)}</span>;
}

export function Icon({src, size}: {src: string; size?: number}) {
    return <i className="exo-icon" aria-hidden="true" style={{backgroundImage: `url(${src})`, width: size, height: size}}/>;
}

export const difficultyClass = (difficulty: Difficulty | null) =>
    difficulty === null ? "" : `exo-d-${DIFFICULTY_NAMES[difficulty].toLowerCase()}`;

/** The lights of a subzone now and after tonight: dashed ones are about to be won or lost. */
export function Lights({track, next = track}: {track: number; next?: number}) {
    const now = controlLights(track);
    const then = controlLights(next);
    const tone = then > 2 ? "good" : then === 2 ? "fair" : then === 1 ? "poor" : "lost";
    return (
        <span className={`exo-lights exo-lights--${tone}`} role="img" aria-label={`Control ${now} of ${MAX_LIGHTS}, ${then} tonight`}>
            {Array.from({length: MAX_LIGHTS}, (_, i) =>
                <i key={i} className={i < Math.min(now, then) ? "on" : i < then ? "up" : i < now ? "down" : ""}/>)}
        </span>
    );
}

export function controlText(track: number, next: number, lost = false) {
    const change = track - next;
    if (controlLights(next) === 0) return lost ? "Lost" : "Lost tonight";
    return change > 0 ? `+${change}` : change < 0 ? `−${-change}` : "";
}

/** Level, XP, power and gold, with the XP of today's plan shown on the bar. */
export function StatusBar({game, plan}: {game: Game; plan: PlanSummary}) {
    const need = xpForLevel(game.level);
    const segments = 16;
    const now = Math.floor(game.xp / need * segments);
    const then = Math.min(segments, Math.floor((game.xp + plan.xp) / need * segments));
    return (
        <header className="exo-panel exo-status">
            <span>Lv<b>{game.level}</b></span>
            <div className="exo-xp">
                <div><span>XP</span><b>{game.xp}/{need}</b></div>
                <div className="exo-xp-bar" aria-hidden="true">
                    {Array.from({length: segments}, (_, i) => <i key={i} className={i < now ? "on" : i < then ? "next" : ""}/>)}
                </div>
            </div>
            <span>Power<b>{getPower(game)}</b></span>
            <span>Gold<b>{game.gold}</b></span>
        </header>
    );
}
