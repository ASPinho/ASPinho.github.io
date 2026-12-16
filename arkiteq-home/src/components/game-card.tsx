import React from "react";

export interface TheButtonProps {
    label: string;
    onclick(): void;
    comingSoon?: boolean;
}
function GameCard (props : TheButtonProps) {
    if (props.comingSoon) {
        return (
            <div className={"game-card game-card--disabled"} aria-disabled={true}>
                <span>
                    {props.label}
                </span>
                <span className={"game-card__badge"}>Coming soon</span>
            </div>
        )
    }

    return (
        <div
            className={"game-card"}
            role={"button"}
            tabIndex={0}
            onClick={() => props.onclick()}
            onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") props.onclick() }}>
            <span>
                {props.label}
            </span>
        </div>
    )
}

export default GameCard
