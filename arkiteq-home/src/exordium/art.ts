import {LootCard} from "./engine";
import {Material, pieceName, RUNE_NAMES, Slot} from "./values";
import axe from "../images/exordium/axe.png";
import bag from "../images/exordium/bag.png";
import cap from "../images/exordium/cap.png";
import chestplate from "../images/exordium/chestplate.png";
import craft from "../images/exordium/craft.png";
import essence from "../images/exordium/essence.png";
import fibre from "../images/exordium/fibre.png";
import gold from "../images/exordium/gold.png";
import grind from "../images/exordium/grind.png";
import helmet from "../images/exordium/helmet.png";
import iron from "../images/exordium/iron.png";
import ironBoots from "../images/exordium/iron-boots.png";
import junk from "../images/exordium/junk.png";
import leatherBoots from "../images/exordium/leather-boots.png";
import locked from "../images/exordium/locked.png";
import quest from "../images/exordium/quest.png";
import rune from "../images/exordium/rune.png";
import scroll from "../images/exordium/scroll.png";
import shop from "../images/exordium/shop.png";
import sword from "../images/exordium/sword.png";
import tunic from "../images/exordium/tunic.png";

export const ICONS = {bag, craft, essence, fibre, gold, grind, iron, junk, locked, quest, rune, scroll, shop};

const PIECES: Record<Slot, string[]> = {
    weapon: [sword, sword, sword, axe, sword],
    head: [cap, helmet],
    body: [tunic, chestplate],
    feet: [leatherBoots, ironBoots],
};

export function pieceIcon(slot: Slot, power: number) {
    const icons = PIECES[slot];
    return icons[Math.max(0, Math.min(power, icons.length) - 1)];
}

const capitalize = (text: string) => text[0].toUpperCase() + text.slice(1);
export const materialLabel = (material: Material) => capitalize(material);

/** Picture, number and name printed on a loot card. */
export function describeCard(card: LootCard): {icon: string; value: string; name: string; special: boolean} {
    switch (card.kind) {
        case "junk": return {icon: ICONS.junk, value: `${card.amount}`, name: "Gold for junk", special: false};
        case "gold": return {icon: ICONS.gold, value: `${card.amount}`, name: "Gold", special: false};
        case "material": return {icon: ICONS[card.material], value: `${card.amount}`, name: materialLabel(card.material), special: false};
        case "piece": return {icon: pieceIcon(card.slot, card.power), value: `+${card.power}`, name: pieceName(card.slot, card.power), special: true};
        case "rune": return {icon: ICONS.rune, value: "+1", name: RUNE_NAMES[card.recipe], special: true};
    }
}
