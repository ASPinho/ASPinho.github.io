import React from "react";
import night from "../images/exordium/night.webp";
import {describeCard, ICONS} from "./art";
import {ControlChange, DayReport, Game, getPower, getQuest, getSubzone, xpForLevel} from "./engine";
import {prizeText} from "./popups";
import {controlText, Icon, Lights} from "./ui";
import {TRACK, TRAVEL_CUBES, ZONES} from "./values";

const PACK_NAMES = {grind: "Grind", gather: "Gather", craft: "Craft"};
const PACK_ICONS = {grind: ICONS.grind, gather: ICONS.fibre, craft: ICONS.craft};

function Scene({title, tall}: {title: string; tall?: boolean}) {
    return <section className={`exo-scene ${tall ? "tall" : ""}`}><img src={night} alt=""/><h1>{title}</h1></section>;
}

function Rewards({report, onChange}: {report: DayReport; onChange: (report: DayReport) => void}) {
    const allOpen = report.opened.length === report.packs.length;
    const cards = report.packs.flatMap((pack, index) => report.opened.includes(index) ? pack.cards.map(card => ({pack, card})) : []);
    const extra = [report.xp.grind && `${report.xp.grind} XP from Grind`, report.xp.gather && `${report.xp.gather} XP from Gather`].filter(Boolean);
    const openAll = () => onChange({...report, opened: report.packs.map((_, index) => index)});
    return <>
        <div className="exo-scroll">
            <Scene title={`Day ${report.day} rewards`}/>
            {report.quests.length > 0 && <section className="exo-panel exo-section"><h3>Quests done</h3><ul>
                {report.quests.map(getQuest).map(quest => <li key={quest.id} className="exo-item">
                    <Icon src={ICONS.quest} size={26}/>
                    <span><b>{quest.name}</b><small>{quest.main ? "Main" : "Side"} quest, {getSubzone(quest.sub).name}</small>
                        {quest.prize && <small className="exo-prize">{prizeText(quest.prize)}</small>}</span>
                    <em>{quest.xp} XP<br/>{quest.gold} gold</em>
                </li>)}
            </ul></section>}
            {report.packs.length > 0 && <section className="exo-panel exo-section exo-packs">
                <h3>Your packs</h3>
                {!allOpen && <div className="exo-pack-row">
                    {report.packs.map((pack, index) => report.opened.includes(index) ? null :
                        <button type="button" key={pack.type} className="exo-pack" aria-label={`Open the ${PACK_NAMES[pack.type]} pack`}
                                onClick={() => onChange({...report, opened: [...report.opened, index]})}>
                            <Icon src={PACK_ICONS[pack.type]} size={64}/><b>{PACK_NAMES[pack.type]}</b>
                            <small>{pack.cards.length} {pack.cards.length === 1 ? "card" : "cards"}</small>
                        </button>)}
                </div>}
                {cards.length > 0 && <ul className={`exo-cards ${cards.length > 4 || !allOpen ? "many" : ""}`}>
                    {cards.map(({pack, card}, index) => {
                        const {icon, value, name, special} = describeCard(card);
                        return <li key={index}><span>{PACK_NAMES[pack.type]}</span>
                            <div className={`exo-card ${special ? "special" : ""}`}><Icon src={icon}/><p><b>{value}</b><small>{name}</small></p></div></li>;
                    })}
                </ul>}
                <p className="exo-hint">{allOpen ? extra.length > 0 && `Also ${extra.join(" and ")}` : "Tap a pack to open it"}</p>
            </section>}
        </div>
        <button type="button" className="exo-button exo-button--go exo-button--big"
                onClick={allOpen ? () => onChange({...report, step: "night"}) : openAll}>{allOpen ? "Continue" : "Open all"}</button>
    </>;
}

function controlResult({before, after, state}: ControlChange) {
    if (state === "secure") return "Safe for good";
    if (state === "lost") return "Gather closed";
    if (state === "reopened") return "Gather open again";
    return controlText(before, after) || "No change";
}

function Night({game, report, onDone}: {game: Game; report: DayReport; onDone: () => void}) {
    const levelUp = game.level > report.levelBefore;
    const need = xpForLevel(game.level);
    const segments = 21;
    const now = Math.floor(game.xp / need * segments);
    const before = levelUp ? 0 : Math.floor(report.xpBefore / need * segments);
    const total = report.xp.quest + report.xp.grind + report.xp.gather;
    const power = getPower(game);
    const news = report.opens.map(item => ({
        gather: "Gather is open. Collect materials on the map.",
        craft: "The smithy is open. Choose a profession there.",
        zone: `The road to ${ZONES[game.zoneMax].name} is open. The trip costs ${TRAVEL_CUBES} cubes.`,
        end: `You finished ${ZONES[game.zoneMax].name}. The prototype ends here, but you can keep playing.`,
    })[item]);
    if (report.professionLevelUp) news.push(`${game.profession} level ${game.professionLevel}. Check the smithy for new recipes.`);
    return <>
        <div className="exo-scroll">
            <Scene title="Night falls" tall/>
            {levelUp && <section className="exo-panel exo-level"><h2>Level {game.level}</h2><p>Power {power}, up from {report.powerBefore}</p></section>}
            {news.length > 0 && <section className="exo-panel exo-section exo-news">{news.map(text => <p key={text}>{text}</p>)}</section>}
            <section className="exo-panel exo-section"><h3>Experience</h3>
                <div className="exo-gain"><b>+{total} XP</b><span>{game.xp}/{need}</span></div>
                <div className="exo-segments" aria-hidden="true">{Array.from({length: segments}, (_, i) => <i key={i} className={i < before ? "on" : i < now ? "new" : ""}/>)}</div>
                {report.professionXp > 0 && <p className="exo-profession">{game.profession} +{report.professionXp} XP</p>}
            </section>
            <section className="exo-panel exo-section exo-pair">
                <div><h3>Gold</h3><b>{game.gold}</b><em>{report.gold ? `+${report.gold}` : "No change"}</em></div>
                <div><h3>Power</h3><b>{power}</b><em>{power > report.powerBefore ? `+${power - report.powerBefore}` : "No change"}</em></div>
            </section>
            {report.control.length > 0 && <section className="exo-panel exo-section"><h3>Control</h3><ul>
                {report.control.map(change => <li key={change.sub} className={`exo-control ${change.after >= TRACK.end ? "bad" : ""}`}>
                    <b>{getSubzone(change.sub).name}</b><Lights track={change.after}/><em>{controlResult(change)}</em>
                </li>)}
            </ul></section>}
        </div>
        <button type="button" className="exo-button exo-button--go exo-button--big" onClick={onDone}>Start day {game.day}</button>
    </>;
}

/** What the day gave you, in two steps: rewards and packs, then the night. */
export function EndOfDay({game, report, update}: {game: Game; report: DayReport; update: (change: (game: Game) => Game) => void}) {
    const change = (next: DayReport) => update(now => ({...now, report: next}));
    const empty = !report.quests.length && !report.packs.length;
    return report.step === "rewards" && !empty
        ? <Rewards report={report} onChange={change}/>
        : <Night game={game} report={report} onDone={() => update(now => ({...now, report: null}))}/>;
}
