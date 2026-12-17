import React from "react";
import RetroConsole from "../retro-console";
import {useNavigate} from "react-router";

export interface HeaderProps {
    pageTitle: string;
    hasBackButton?: boolean;
}

function PageHeader (props : HeaderProps)  {

    const navigate = useNavigate();

    return (
        <div id="header">
            <RetroConsole>
                <div id={"header-content"}>
                    {props.hasBackButton ? (
                        // The chevron and the site name go back together, as one control.
                        <button
                            type="button"
                            id="the-title"
                            className="the-title--back"
                            aria-label="Back to Arkiteq Apps"
                            onClick={() => {navigate("..", {relative: "path"})}}
                        >
                            <span className="back-chevron" aria-hidden="true"/>
                            <span>Arkiteq Apps</span>
                        </button>
                    ) : (
                        <div id="the-title">
                            Arkiteq Apps
                        </div>
                    )}
                    <span>{props.pageTitle}</span>
                </div>
            </RetroConsole>
        </div>
    )
}

export default PageHeader
