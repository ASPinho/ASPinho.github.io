import React, {useCallback, useEffect, useState} from "react";
import {BagScreen, ShopScreen} from "../exordium/bag-screen";
import {EndOfDay} from "../exordium/end-of-day";
import {Game, newGame, summarize} from "../exordium/engine";
import {MapScreen} from "../exordium/map-screen";
import {loadGame, saveGame} from "../exordium/save";
import {StatusBar} from "../exordium/ui";
import {CUBES_PER_DAY} from "../exordium/values";
import night from "../images/exordium/night.webp";
import "../styles/exordium.css";

/** Playable prototype of Exordium. The page is not linked from the site; the game is saved on the device. */
export default function Exordium() {
    const [game, setGame] = useState<Game>(loadGame);
    const [screen, setScreen] = useState<"map" | "bag" | "shop">("map");
    const [saved, setSaved] = useState(true);
    const update = useCallback((change: (game: Game) => Game) => setGame(change), []);
    const toMap = () => setScreen("map");

    useEffect(() => setSaved(saveGame(game)), [game]);
    useEffect(() => {
        // Ready before the first day ends, so the night never appears blank.
        new Image().src = night;
    }, []);

    let content: React.ReactNode;
    if (game.report) {
        content = <EndOfDay game={game} report={game.report} update={update}/>;
    } else {
        content = <>
            <StatusBar game={game} plan={summarize(game)}/>
            {!saved && <p className="exo-hint exo-warning">This browser is not saving your game</p>}
            {screen === "bag" ? <BagScreen game={game} update={update} onClose={toMap} onReset={() => { setGame(newGame(Date.now() | 0)); toMap(); }}/>
                : screen === "shop" ? <ShopScreen game={game} update={update} onClose={toMap}/>
                    : <MapScreen game={game} update={update} onBag={() => setScreen("bag")} onShop={() => setScreen("shop")}/>}
            {!game.welcomed && <div className="exo-welcome" role="dialog" aria-label="Exordium">
                <div className="exo-panel">
                    <h1>Exordium</h1>
                    <p>You have {CUBES_PER_DAY} cubes a day. Tap a square on the map to see what you can do there, and place your cubes.</p>
                    <p>End the day to get your rewards.</p>
                    <button type="button" className="exo-button exo-button--go exo-button--big" onClick={() => update(now => ({...now, welcomed: true}))}>Start day 1</button>
                </div>
            </div>}
        </>;
    }

    return (
        <div className="exo">
            <title>Exordium</title>
            <meta name="robots" content="noindex"/>
            <div className="exo-screen">{content}</div>
            <p className="exo-rotate">Turn your phone upright to play</p>
        </div>
    );
}
