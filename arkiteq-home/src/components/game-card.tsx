import React from "react";

export interface TheButtonProps {
    label: string;
    /** Smaller line under the title, e.g. the edition or expansion. */
    subtitle?: string;
    onclick?(): void;
    details?: React.ReactNode;
    tags?: string[];
    /** External link shown on the card, e.g. the game's BoardGameGeek page. */
    link?: { href: string; label: string };
    highlighted?: boolean;
    disabled?: boolean;
    disabledNote?: string;
    /** Shorthand for a card that isn't ready yet: disabled with a 'Coming soon' note. */
    comingSoon?: boolean;
}
function GameCard (cardProps : TheButtonProps) {
    const props = cardProps.comingSoon
        ? {...cardProps, disabled: true, disabledNote: cardProps.disabledNote ?? "Coming soon"}
        : cardProps;
    const classes = ["game-card"];
    if (props.highlighted) classes.push("is-highlighted");
    if (props.disabled) classes.push("is-disabled");
    if (props.link) classes.push("has-link");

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
            <span className="game-card__title">
                {props.label}
                {props.subtitle && <span className="game-card__subtitle">{props.subtitle}</span>}
            </span>
            {props.details && <span className="game-card__details">{props.details}</span>}
            {props.tags && props.tags.length > 0 &&
                <span className="game-card__tags">
                    {props.tags.map(tag => <span key={tag} className="game-card__tag">{tag}</span>)}
                </span>
            }
            {props.link &&
                <a className="game-card__link" href={props.link.href} target="_blank" rel="noreferrer"
                   onClick={event => event.stopPropagation()}
                   onKeyDown={event => event.stopPropagation()}>
                    {props.link.label}
                </a>}
            {props.disabled && props.disabledNote &&
                <span className="game-card__note">{props.disabledNote}</span>}
        </div>
    )
}

export default GameCard
