import React, {useState} from "react";
import {getKittensTabs} from "../scripts/kittens";
import PageTitleBar from "../components/page-structure/page-title-bar";
import DefaultLayout from "../components/layouts/default-layout";
import PageTitleTabs from "../components/page-structure/page-title-tabs";
import EkSetup from "../components/ek-setup";
import EkInteractions from "../components/ek-interactions";
import PageContent from "../components/page-structure/page-content";

// Not routed any more: this page is kept only as a reference for reusable pieces
// (the retro table in SimpleTable, the Setup/Card Interactions view toggle in PageTitleTabs,
// and the accordion style in InteractionCard). To publish it again, add a "game-library/ek"
// route in index.tsx and "ek" to AVAILABLE_GAME_ROUTES in scripts/games.ts.

function ExplodingKittens () {

    const [activeTitleTab, setActiveTitleTab] = useState( 1);

    function changeActiveTab(id : number) {
        setActiveTitleTab(id);
    }

    return (
        <>
            <DefaultLayout pageTitle={"Kittens"} hasBackNavigation={true}>
                <PageTitleBar title="Setting up Kittens" subtitle="A quick guide to getting the game started">
                    <PageTitleTabs tabs={getKittensTabs()} activeTab={activeTitleTab} setActiveTab={changeActiveTab}/>
                </PageTitleBar>
                <PageContent>
                    <div className={"display-flex flex-column-wrap row-gap-m"}>
                        {activeTitleTab === 2 && <EkInteractions/>}
                        {activeTitleTab === 1 && <EkSetup/>}
                    </div>
                </PageContent>
            </DefaultLayout>
        </>
    );
}

export default ExplodingKittens