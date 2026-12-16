import React from "react";

export interface TheButtonProps {
    label: string;
    onclick?(): void;
    details?: string;
    tags?: string[];
    highlighted?: boolean;
    disabled?: boolean;
    disabledNote?: string;
}
function GameCard (props : TheButtonProps) {
    const classes = ["game-card"];
    if (props.highlighted) classes.push("is-highlighted");
    if (props.disabled) classes.push("is-disabled");

    const isClickable = !props.disabled && props.onclick !== undefined;

    return (
        <div
            className={classes.join(" ")}
            role={isClickable ? "button" : undefined}
            tabIndex={isClickable ? 0 : undefined}
            aria-disabled={props.disabled || undefined}
            onClick={() => isClickable && props.onclick!()}
            onKeyDown={(event) => {
                if (isClickable && (event.key === "Enter" || event.key === " ")) {
                    event.preventDefault();
                    props.onclick!();
                }
            }}>
            <span>
                {props.label}
            </span>
            {props.details && <span className="game-card__details">{props.details}</span>}
            {props.tags && props.tags.length > 0 &&
                <span className="game-card__tags">
                    {props.tags.map(tag => <span key={tag} className="game-card__tag">{tag}</span>)}
                </span>
            }
            {props.disabled && props.disabledNote &&
                <span className="game-card__note">{props.disabledNote}</span>}
        </div>
    )
}

export default GameCard
