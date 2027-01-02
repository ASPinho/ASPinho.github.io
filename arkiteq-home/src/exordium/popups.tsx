import React, {useEffect, useRef, useState} from "react";
import {
    Action,
    addAction,
    cancelTrip,
    chooseProfession,
    craftCubes,
    craftDifficulty,
    Difficulty,
    DIFFICULTY_NAMES,
    Game,
    gatherAmount,
    getPower,
    getSubzone,
    grindCubes,
    grindDifficulty,
    grindXp,
    knownRecipes,
    MATERIALS,
    nextMainQuest,
    nextTrack,
    PlanSummary,
    questCubes,
    questDifficulty,
    Refusal,
    removeAction,
    summarize,
    whyNot,
} from "./engine";
import {MAPS, SquareKind} from "./maps";
import {controlText, Cubes, difficultyClass, Lights} from "./ui";
import {
    GATHER,
    MATERIAL_NAMES,
    pieceName,
    Prize,
    Profession,
    PROFESSIONS,
    Quest,
    Recipe,
    RUNE_NAMES,
    Slot,
    TRAVEL_CUBES,
    ZONES,
} from "./values";

export type Open = {sub: string; kind: SquareKind} | {travel: number};
type Update = (change: (game: Game) => Game) => void;

interface RowProps {
    title: string;
    detail: string;
    cubes: number;
    planned: boolean;
    refusal: Refusal | null;
    /** An empty row whose turn comes after the one before it. */
    waiting?: boolean;
    difficulty?: Difficulty;
    onToggle: () => void;
}

const REFUSALS: Record<Refusal, string> = {
    cubes: "Not enough cubes",
    power: "Not enough power",
    materials: "Not enough materials",
    closed: "Closed",
};

/** One time you do the action. Tapping the row places its cubes, and tapping again takes them back. */
function Row({title, detail, cubes, planned, refusal, waiting = false, difficulty, onToggle}: RowProps) {
    return (
        <button type="button" className={`exo-row ${planned ? "on" : ""}`} aria-pressed={planned}
                disabled={!planned && (waiting || refusal !== null)} onClick={onToggle}>
            <span>
                <b>{title}</b>
                <small>{detail}</small>
                {difficulty !== undefined && <small className={`exo-row-level ${difficultyClass(difficulty)}`}>{DIFFICULTY_NAMES[difficulty]}</small>}
                {!planned && refusal && refusal !== "power" && <small>{REFUSALS[refusal]}</small>}
            </span>
            <Cubes count={cubes} full={planned}/>
        </button>
    );
}

const ORDINALS = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth", "Eleventh", "Twelfth"];
const ordinal = (index: number) => ORDINALS[index] ?? `${index + 1}th`;

export function prizeText(prize: Prize) {
    if (!prize) return "";
    return prize === "recipe" ? "special recipe" : `${pieceName(prize.slot, prize.power)} +${prize.power}`;
}

const rewardText = (quest: Quest) => [`${quest.xp} XP`, `${quest.gold} gold`, prizeText(quest.prize)].filter(Boolean).join(", ");

/** Quests a square offers today: the planned ones and, for main quests, only the next in line. */
export function squareQuests(game: Game, plan: PlanSummary, sub: string, kind: "main" | "side"): Quest[] {
    const zone = ZONES[getSubzone(sub).zone];
    if (kind === "side") return zone.side.filter(quest => quest.sub === sub && !game.done.includes(quest.id));
    const next = nextMainQuest(game, getSubzone(sub).zone, plan.quests);
    return zone.main.filter(quest => quest.sub === sub && (plan.quests.includes(quest.id) || quest.id === next?.id));
}

const materialsText = (materials: Recipe["materials"]) =>
    MATERIALS.filter(material => materials[material]).map(material => `${materials[material]} ${MATERIAL_NAMES[material]}`).join(", ");

function QuestRows({game, plan, quests, update}: {game: Game; plan: PlanSummary; quests: Quest[]; update: Update}) {
    return <>{quests.map(quest => {
        const action: Action = {type: "quest", id: quest.id};
        const index = game.plan.findIndex(item => item.type === "quest" && item.id === quest.id);
        const planned = plan.quests.includes(quest.id);
        const refusal = planned ? null : whyNot(game, action);
        const alone = quests.length === 1;
        const need = refusal === "power" ? `Needs power ${quest.power}` : null;
        return <Row key={quest.id} title={alone ? rewardText(quest) : quest.name}
                    detail={alone ? need ?? (planned ? "Tap to take the cubes back" : `Tap to place ${questCubes(game, quest.id)} cubes`)
                        : need ? `${rewardText(quest)}. ${need}` : rewardText(quest)}
                    difficulty={alone ? undefined : questDifficulty(game, quest.id)}
                    cubes={questCubes(game, quest.id)} planned={planned} refusal={refusal}
                    onToggle={() => update(now => planned ? removeAction(now, index) : addAction(now, action))}/>;
    })}</>;
}

/** Rows for an action you can repeat: the planned ones, then empty ones up to at least three. */
function RepeatRows({game, sub, kind, update}: {game: Game; sub: string; kind: "grind" | "gather"; update: Update}) {
    const action: Action = {type: kind, sub};
    const planned = game.plan.flatMap((item, index) => item.type === kind && item.sub === sub ? [index] : []);
    const fights = game.plan.filter(item => item.type === "grind").length;
    const refusal = whyNot(game, action);
    const rows = Math.max(kind === "grind" ? 3 : 2, planned.length + 1);
    return <>{Array.from({length: rows}, (_, i) => {
        const on = i < planned.length;
        const order = on ? game.plan.slice(0, planned[i]).filter(item => item.type === "grind").length : fights + i - planned.length;
        const title = kind === "grind"
            ? `${grindXp(game, sub, order)} XP, 1 loot card`
            : `${gatherAmount(game, sub)} ${MATERIAL_NAMES[getSubzone(sub).material!]}, ${GATHER.xp} XP`;
        return <Row key={i} title={title} detail={`${ordinal(i)} ${kind === "grind" ? "fight" : "trip"}`}
                    cubes={kind === "grind" ? grindCubes(game, sub) : GATHER.cubes} planned={on}
                    refusal={on ? null : refusal} waiting={i > planned.length}
                    onToggle={() => update(now => on ? removeAction(now, planned[i]) : addAction(now, action))}/>;
    }).filter((_, i) => i <= planned.length || refusal === null)}</>;
}

function CraftRows({game, update}: {game: Game; update: Update}) {
    return <>{knownRecipes(game).flatMap(recipe => (recipe.makes === "enchant" ? [null] : recipe.makes).map((slot: Slot | null) => {
        const action: Action = {type: "craft", recipe: recipe.id, slot};
        const planned = game.plan.flatMap((item, index) => item.type === "craft" && item.recipe === recipe.id && item.slot === slot ? [index] : []);
        const refusal = whyNot(game, action);
        const title = slot ? `${pieceName(slot, recipe.power)} +${recipe.power}` : `${RUNE_NAMES[recipe.id]} +1`;
        const detail = `${materialsText(recipe.materials)}. Sells for ${recipe.sells}`;
        const row = (key: number, on: boolean) =>
            <Row key={`${recipe.id}-${slot}-${key}`} title={title} detail={detail} cubes={craftCubes(game, recipe.id)} planned={on}
                 refusal={on ? null : refusal} difficulty={craftDifficulty(game, recipe.id)}
                 onToggle={() => update(now => on ? removeAction(now, planned[key]) : addAction(now, action))}/>;
        return [...planned.map((_, i) => row(i, true)), ...(planned.length && refusal ? [] : [row(planned.length, false)])];
    }))}</>;
}

function ProfessionRows({selected, onSelect}: {selected: Profession | null; onSelect: (profession: Profession) => void}) {
    return <>{(Object.keys(PROFESSIONS) as Profession[]).map(profession =>
        <button type="button" key={profession} className={`exo-row ${selected === profession ? "on" : ""}`}
                aria-pressed={selected === profession} onClick={() => onSelect(profession)}>
            <span><b>{profession}</b><small>{PROFESSIONS[profession].about}</small></span>
        </button>)}</>;
}

interface PopupProps {
    game: Game;
    open: Open;
    update: Update;
    onClose: () => void;
    panelRef: React.RefObject<HTMLDivElement | null>;
}

/** The enlarged square: what the action gives, its cubes and its effect on the subzone. */
export function Popup({game, open, update, onClose, panelRef}: PopupProps) {
    const plan = summarize(game);
    const [profession, setProfession] = useState<Profession | null>(null);
    const doneRef = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        doneRef.current?.focus({preventScroll: true});
        const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [onClose]);

    let caption: string;
    let title: string;
    let note: string | undefined;
    let difficulty: Difficulty | null = null;
    let rows: React.ReactNode;
    let footer: React.ReactNode = null;
    let view: [number, number] = [50, 20];
    let button = <button type="button" ref={doneRef} className="exo-button exo-button--go" onClick={onClose}>Done</button>;

    if ("travel" in open) {
        const target = ZONES[open.travel].name;
        const cancels = plan.steps.some(step => step.action.type === "travel");
        const action: Action = {type: "travel", zone: open.travel};
        const go = (change: (game: Game) => Game) => () => {
            update(change);
            onClose();
        };
        caption = "Travel";
        title = target;
        note = cancels ? undefined : "What you plan next happens there";
        rows = <>
            {cancels && <button type="button" className="exo-row" onClick={go(cancelTrip)}>
                <span><b>Cancel the trip</b><small>Also clears what you planned after it</small></span>
            </button>}
            <Row title={`Go to ${target}`} detail="A trip between zones" cubes={TRAVEL_CUBES} planned={false}
                 refusal={whyNot(game, action)} onToggle={go(now => addAction(now, action))}/>
        </>;
        button = <button type="button" ref={doneRef} className="exo-button exo-button--go" onClick={onClose}>Stay here</button>;
    } else if (open.kind === "craft") {
        caption = game.profession ? `Craft · ${game.profession} lv ${game.professionLevel}` : "Craft";
        title = "Smithy";
        view = MAPS[plan.zone].squares["village:craft"].view;
        if (game.profession) {
            rows = <CraftRows game={game} update={update}/>;
            footer = <><span>Materials left</span><b>{MATERIALS.map(material => `${plan.materials[material]} ${MATERIAL_NAMES[material]}`).join(", ")}</b></>;
        } else {
            title = "Choose a profession";
            note = "You can only have one";
            rows = <ProfessionRows selected={profession} onSelect={setProfession}/>;
            button = profession
                ? <button type="button" className="exo-button exo-button--go" onClick={() => update(now => chooseProfession(now, profession))}>Choose</button>
                : <button type="button" ref={doneRef} className="exo-button" onClick={onClose}>Later</button>;
        }
    } else {
        const sub = getSubzone(open.sub);
        view = MAPS[sub.zone].squares[`${open.sub}:${open.kind}`].view;
        if (open.kind === "main" || open.kind === "side") {
            const quests = squareQuests(game, plan, open.sub, open.kind);
            const name = open.kind === "main" ? "Main quest" : "Side quest";
            caption = `${name}${quests.length === 1 ? "" : "s"} · ${sub.name}`;
            title = quests.length === 1 ? quests[0].name : `${quests.length} ${name.toLowerCase()}s`;
            if (quests.length === 1) {
                difficulty = questDifficulty(game, quests[0].id);
                note = `Needs power ${quests[0].power}. You have ${getPower(game)}.`;
            } else {
                note = `You have power ${getPower(game)}`;
            }
            rows = <QuestRows game={game} plan={plan} quests={quests} update={update}/>;
        } else {
            caption = `${open.kind === "grind" ? "Grind" : "Gather"} · ${sub.name}`;
            title = open.kind === "grind" ? sub.foes : sub.source;
            if (open.kind === "grind") difficulty = grindDifficulty(game, open.sub);
            if (open.kind === "gather" && game.lost[open.sub]) note = "Closed until you win the subzone back";
            rows = <RepeatRows game={game} sub={open.sub} kind={open.kind} update={update}/>;
        }
        if (open.sub in game.track && !game.secure.includes(open.sub)) {
            const next = nextTrack(game, open.sub, plan.touched);
            footer = <><span>{sub.name} control</span>
                <span className="exo-foot-lights"><Lights track={game.track[open.sub]} next={next}/><b>{controlText(game.track[open.sub], next, game.lost[open.sub])}</b></span></>;
        }
    }

    return (
        <div ref={panelRef} className={`exo-popup ${difficultyClass(difficulty)}`} role="dialog" aria-label={`${caption}: ${title}`}>
            <div className="exo-popup-caption"><span>{caption}</span>{difficulty !== null && <b>{DIFFICULTY_NAMES[difficulty]}</b>}</div>
            <div className="exo-popup-scene">
                <img src={MAPS["travel" in open ? open.travel : plan.zone].image} alt="" style={{translate: `${-Math.min(80, Math.max(20, view[0]))}% ${-view[1]}%`}}/>
                <div><h2>{title}</h2>{note && <p>{note}</p>}</div>
            </div>
            <div className="exo-popup-rows">{rows}</div>
            {footer && <div className="exo-popup-foot">{footer}</div>}
            {button}
        </div>
    );
}
