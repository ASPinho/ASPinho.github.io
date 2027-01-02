import React, {useState} from "react";
import {ICONS, materialLabel, pieceIcon} from "./art";
import {
    buyGear,
    buyMaterial,
    buyRecipe,
    enchantablePieces,
    equip,
    Game,
    getRecipe,
    hasGather,
    materialPrice,
    MATERIALS,
    Piece,
    pieceValue,
    sellPiece,
    sellRune,
    shopGear,
    shopRecipes,
    SLOTS,
    useRune,
    xpForProfession,
} from "./engine";
import {Icon} from "./ui";
import {MATERIAL_NAMES, pieceName, RUNE_NAMES, Slot, SLOT_NAMES} from "./values";

type Update = (change: (game: Game) => Game) => void;

/** What wearing a piece changes, counting the enchant you lose. */
const gain = (game: Game, piece: Pick<Piece, "slot" | "power">) => piece.power - game.gear[piece.slot] - game.enchants[piece.slot];
const gainText = (change: number) => change > 0 ? `+${change} power` : change < 0 ? `−${-change} power` : "Same power";

export const hasUpgrade = (game: Game) => game.bag.some(piece => gain(game, piece) > 0)
    || (enchantablePieces(game).length > 0 && Object.values(game.runes).some(count => count > 0));

function Item({icon, name, detail, children}: {icon: string; name: string; detail?: string; children?: React.ReactNode}) {
    return <li className="exo-item"><Icon src={icon} size={32}/><span><b>{name}</b>{detail && <small>{detail}</small>}</span>{children}</li>;
}

function Small({children, go, ...props}: React.ButtonHTMLAttributes<HTMLButtonElement> & {go?: boolean}) {
    return <button type="button" className={`exo-button exo-button--small ${go ? "exo-button--go" : ""}`} {...props}>{children}</button>;
}

function Section({title, children}: {title: string; children: React.ReactNode}) {
    return <section className="exo-panel exo-section"><h3>{title}</h3><ul>{children}</ul></section>;
}

function Runes({game, update}: {game: Game; update: Update}) {
    const [using, setUsing] = useState<string | null>(null);
    const slots = enchantablePieces(game);
    return <>{Object.entries(game.runes).filter(([, count]) => count > 0).map(([id, count]) => <React.Fragment key={id}>
        <Item icon={ICONS.rune} name={`${RUNE_NAMES[id]}${count > 1 ? ` x${count}` : ""}`}
              detail={slots.length ? "+1 power on a piece you wear" : "No piece left to enchant"}>
            <Small go disabled={!slots.length} onClick={() => setUsing(using === id ? null : id)}>Use</Small>
            <Small onClick={() => update(now => sellRune(now, id))} aria-label={`Sell ${RUNE_NAMES[id]}`}>Sell {getRecipe(id).sells}</Small>
        </Item>
        {using === id && slots.length > 0 && <li className="exo-choices">{slots.map(slot =>
            <Small key={slot} onClick={() => { update(now => useRune(now, id, slot)); setUsing(null); }}>{pieceName(slot, game.gear[slot])}</Small>)}</li>}
    </React.Fragment>)}</>;
}

/** What you wear, carry and own. Nothing here costs cubes. */
export function BagScreen({game, update, onClose, onReset}: {game: Game; update: Update; onClose: () => void; onReset: () => void}) {
    const [resetting, setResetting] = useState(false);
    const worn = (slot: Slot) => {
        const enchant = game.enchants[slot];
        return `+${game.gear[slot]} power${enchant ? `, +${enchant} rune` : ""}`;
    };
    const runes = Object.values(game.runes).some(count => count > 0);
    return <>
        <main className="exo-scroll">
            <Section title="You wear">
                {SLOTS.map(slot => game.gear[slot]
                    ? <Item key={slot} icon={pieceIcon(slot, game.gear[slot])} name={pieceName(slot, game.gear[slot])} detail={worn(slot)}/>
                    : <li key={slot} className="exo-item empty"><Icon src={pieceIcon(slot, 1)} size={32}/><span><b>{SLOT_NAMES[slot]}</b><small>Empty</small></span></li>)}
            </Section>
            <Section title="In your bag">
                {!game.bag.length && !runes && <li className="exo-empty">No gear in your bag</li>}
                {game.bag.map((piece, index) => <Item key={`${index}-${piece.slot}-${piece.power}`} icon={pieceIcon(piece.slot, piece.power)}
                                                      name={`${pieceName(piece.slot, piece.power)} +${piece.power}`} detail={gainText(gain(game, piece))}>
                    <Small go={gain(game, piece) > 0} onClick={() => update(now => equip(now, index))} aria-label={`Wear ${pieceName(piece.slot, piece.power)}`}>Wear</Small>
                    <Small onClick={() => update(now => sellPiece(now, index))} aria-label={`Sell ${pieceName(piece.slot, piece.power)} for ${pieceValue(piece)} gold`}>Sell {pieceValue(piece)}</Small>
                </Item>)}
                <Runes game={game} update={update}/>
            </Section>
            {hasGather(game) && <section className="exo-panel exo-section exo-materials"><h3>Materials</h3><div>
                {MATERIALS.map(material => <span key={material}><Icon src={ICONS[material]} size={32}/><b>{game.materials[material]}</b><small>{materialLabel(material)}</small></span>)}
            </div></section>}
            {game.profession && <Section title="Profession">
                <Item icon={ICONS.craft} name={`${game.profession} level ${game.professionLevel}`} detail={`${game.professionXp}/${xpForProfession(game.professionLevel)} XP`}/>
            </Section>}
            <section className="exo-panel exo-section exo-reset">
                <span>Day {game.day}</span>
                {resetting
                    ? <><span>Erase this game?</span><Small onClick={() => setResetting(false)}>Keep</Small><Small go onClick={onReset}>Erase</Small></>
                    : <Small onClick={() => setResetting(true)}>New game</Small>}
            </section>
        </main>
        <button type="button" className="exo-button exo-button--go exo-button--big" onClick={onClose}>Back to the map</button>
    </>;
}

/** Gear, materials and recipes of the zones you opened. */
export function ShopScreen({game, update, onClose}: {game: Game; update: Update; onClose: () => void}) {
    const [note, setNote] = useState("Gear you buy goes to your bag");
    const recipes = shopRecipes(game);
    const buy = (change: (game: Game) => Game, text: string) => () => { update(change); setNote(text); };
    return <>
        <main className="exo-scroll">
            <p className="exo-hint" role="status">{note}</p>
            <Section title="Gear">
                {shopGear(game).map(offer => {
                    const name = pieceName(offer.slot, offer.power);
                    return <Item key={`${offer.slot}-${offer.power}`} icon={pieceIcon(offer.slot, offer.power)} name={`${name} +${offer.power}`} detail={gainText(gain(game, offer))}>
                        <Small go={gain(game, offer) > 0 && offer.price <= game.gold} disabled={offer.price > game.gold}
                               aria-label={`Buy ${name} for ${offer.price} gold`} onClick={buy(now => buyGear(now, offer), `${name} is in your bag`)}>{offer.price} gold</Small>
                    </Item>;
                })}
            </Section>
            {hasGather(game) && <Section title="Materials">
                {MATERIALS.map(material => <Item key={material} icon={ICONS[material]} name={materialLabel(material)} detail={`You have ${game.materials[material]}`}>
                    <Small disabled={materialPrice(material) > game.gold} aria-label={`Buy 1 ${MATERIAL_NAMES[material]} for ${materialPrice(material)} gold`}
                           onClick={buy(now => buyMaterial(now, material), `You bought 1 ${MATERIAL_NAMES[material]}`)}>{materialPrice(material)} gold</Small>
                </Item>)}
            </Section>}
            {recipes.length > 0 && <Section title="Recipes">
                {recipes.map(recipe => {
                    const slots = recipe.makes === "enchant" ? [RUNE_NAMES[recipe.id]] : recipe.makes.map(slot => pieceName(slot, recipe.power));
                    const name = slots.join(", ");
                    return <Item key={recipe.id} icon={ICONS.scroll} name={name} detail={`Power +${recipe.power || 1}. Sells for ${recipe.sells}`}>
                        <Small disabled={recipe.price > game.gold} aria-label={`Buy recipe ${name} for ${recipe.price} gold`}
                               onClick={buy(now => buyRecipe(now, recipe.id), "New recipe at the smithy")}>{recipe.price} gold</Small>
                    </Item>;
                })}
            </Section>}
        </main>
        <button type="button" className="exo-button exo-button--go exo-button--big" onClick={onClose}>Back to the map</button>
    </>;
}
