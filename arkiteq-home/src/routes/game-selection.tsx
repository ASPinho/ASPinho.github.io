import React from "react";
import DefaultLayout from "../components/layouts/default-layout";
import PageTitleBar from "../components/page-structure/page-title-bar";
import PageContent from "../components/page-structure/page-content";
import {useNavigate} from "react-router-dom";
import GameCard from "../components/game-card";
import { getGames} from "../scripts/games";

// Games that already have a setup page. Add the route here when a new page ships.
const AVAILABLE_ROUTES = new Set(["ek"])

function GameSelection () {

    const games = getGames()
    const navigate = useNavigate()

    return (
        <>
            <DefaultLayout pageTitle={"Game Picker"} hasBackNavigation={true}>
                <PageTitleBar title="Pick a game" subtitle="Setup guides for game night"/>
                <PageContent>
                    <div className={"display-flex flex-row-wrap row-gap-l column-gap-xl"}>
                        {games.map((game,index) => (
                            <GameCard key={index+1} label={game.title} onclick={() => navigate(game.route)} comingSoon={!AVAILABLE_ROUTES.has(game.route)}/>
                        ))}
                    </div>
                </PageContent>
            </DefaultLayout>
        </>
    )
}

export default GameSelection