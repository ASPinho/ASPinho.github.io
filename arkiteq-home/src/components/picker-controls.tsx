import React from "react";

/*
 * Controls for the Game Picker panel, styled after a racing steering wheel:
 * rotary dials, a three-position lever, lit buttons, shift paddles and rev-light LEDs.
 */

export interface DialOption<T> {
    label: string;
    value: T;
}

interface DialProps<T> {
    label: string;
    options: DialOption<T>[];
    value: T;
    onChange: (value: T) => void;
    /** Degrees between the first and last position. */
    sweep?: number;
}

/** Rotary dial: click a position, or click/arrow-key the knob to turn it. */
export function Dial<T>({label, options, value, onChange, sweep = 270}: DialProps<T>) {
    const index = Math.max(0, options.findIndex(option => option.value === value));
    const step = options.length > 1 ? sweep / (options.length - 1) : 0;
    const angleOf = (i: number) => -sweep / 2 + i * step;
    const at = (i: number, radius: number) => {
        const radians = angleOf(i) * Math.PI / 180;
        return {left: `${50 + radius * Math.sin(radians)}%`, top: `${50 - radius * Math.cos(radians)}%`};
    };
    const turn = (by: number) => onChange(options[(index + by + options.length) % options.length].value);

    return (
        <div className="picker-dial">
            <div className="picker-dial__face" role="radiogroup" aria-label={label}>
                {options.map((option, i) => (
                    <React.Fragment key={option.label}>
                        <span
                            className={"picker-dial__tick" + (i === index ? " is-active" : "")}
                            style={{...at(i, 31), transform: `translate(-50%, -50%) rotate(${angleOf(i)}deg)`}}
                            aria-hidden="true"/>
                        <button
                            type="button"
                            role="radio"
                            aria-checked={i === index}
                            className={"picker-dial__label" + (i === index ? " is-active" : "")}
                            style={at(i, 45)}
                            onClick={() => onChange(option.value)}>
                            {option.label}
                        </button>
                    </React.Fragment>
                ))}
                <button
                    type="button"
                    className="picker-dial__knob"
                    aria-label={`Turn ${label}`}
                    onClick={() => turn(1)}
                    onKeyDown={e => {
                        if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); turn(1); }
                        if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); turn(-1); }
                    }}>
                    <span className="picker-dial__pointer" style={{transform: `rotate(${angleOf(index)}deg)`}}/>
                </button>
            </div>
            <div className="picker-caption">{label}</div>
        </div>
    );
}

interface LeverProps<T> {
    label: string;
    options: DialOption<T>[];
    value: T;
    onChange: (value: T) => void;
}

/** Sliding lever with one detent per option; exactly one position is always selected. */
export function Lever<T>({label, options, value, onChange}: LeverProps<T>) {
    const index = Math.max(0, options.findIndex(option => option.value === value));
    const share = 100 / options.length;

    return (
        <div className="picker-lever">
            <div className="picker-caption picker-lever__caption">{label}</div>
            <div className="picker-lever__track" role="radiogroup" aria-label={label}>
                {options.map((option, i) => (
                    <button
                        key={option.label}
                        type="button"
                        role="radio"
                        aria-checked={i === index}
                        aria-label={option.label}
                        className="picker-lever__slot"
                        onClick={() => onChange(option.value)}/>
                ))}
                <span
                    className="picker-lever__thumb"
                    style={{left: `${index * share + share / 2}%`}}
                    aria-hidden="true"/>
            </div>
            <div className="picker-lever__labels" aria-hidden="true">
                {options.map((option, i) => (
                    <button
                        key={option.label}
                        type="button"
                        tabIndex={-1}
                        className={i === index ? "is-active" : ""}
                        onClick={() => onChange(option.value)}>
                        {option.label}
                    </button>
                ))}
            </div>
        </div>
    );
}

interface LitButtonProps {
    code: string;
    label: string;
    active: boolean;
    onClick: () => void;
}

/** Round button that lights up when on, with its full name underneath. */
export function LitButton({code, label, active, onClick}: LitButtonProps) {
    return (
        <button
            type="button"
            className={"picker-lit" + (active ? " is-active" : "")}
            aria-pressed={active}
            aria-label={label}
            onClick={onClick}>
            <span className="picker-lit__cap" aria-hidden="true">{code}</span>
            <span className="picker-lit__label" aria-hidden="true">{label}</span>
        </button>
    );
}

/** Rev-light colours by position, green to red, as on a racing wheel. */
const LED_COLOURS = [
    "#4fc879", "#4fc879", "#4fc879", "#4fc879", "#4fc879",
    "#BDFF3F", "#BDFF3F", "#BDFF3F",
    "#FFD23F", "#FFD23F", "#FFD23F",
    "#FF9A3C", "#FF9A3C",
    "#FF4D4D", "#FF4D4D",
];

export const LED_COUNT = LED_COLOURS.length;

export function LedStrip({lit}: {lit: number}) {
    return (
        <div className="picker-leds" aria-hidden="true">
            {LED_COLOURS.map((colour, i) => (
                <span
                    key={i}
                    className={"picker-led" + (i < lit ? " is-on" : "") + (i === lit - 1 ? " is-current" : "")}
                    style={{"--led": colour} as React.CSSProperties}/>
            ))}
        </div>
    );
}

interface PaddleProps {
    side: "left" | "right";
    label: string;
    /** Accessible name, e.g. "Previous game". */
    title: string;
    disabled?: boolean;
    onClick: () => void;
}

const PADDLE_PATHS = {
    left: "M116 14 L116 66 L34 76 Q8 78 5 56 L4 30 Q4 10 24 8 L84 4 Q100 3 104 10 Z",
    right: "M4 14 L4 66 L86 76 Q112 78 115 56 L116 30 Q116 10 96 8 L36 4 Q20 3 16 10 Z",
};

/** Gear-shift paddle (only the blade). */
export function Paddle({side, label, title, disabled, onClick}: PaddleProps) {
    const boltX = side === "left" ? 102 : 18;
    return (
        <button type="button" className="picker-paddle" disabled={disabled} onClick={onClick} aria-label={title}>
            <svg viewBox="0 0 120 80" aria-hidden="true">
                <path d={PADDLE_PATHS[side]}/>
                <circle cx={boltX} cy="28" r="3.5"/>
                <circle cx={boltX} cy="50" r="3.5"/>
                <text x={side === "left" ? 54 : 66} y="46" textAnchor="middle">{label}</text>
            </svg>
        </button>
    );
}

/** Octagonal bolted plate button. */
export function PlateButton({label, title, onClick, disabled}: {label: string; title: string; onClick: () => void; disabled?: boolean}) {
    return (
        <button type="button" className="picker-plate" onClick={onClick} disabled={disabled} aria-label={title} title={title}>
            <svg viewBox="0 0 128 66" aria-hidden="true">
                <path d="M14 3 H114 L125 14 V52 L114 63 H14 L3 52 V14 Z"/>
                <circle cx="14" cy="14" r="3"/><circle cx="114" cy="14" r="3"/>
                <circle cx="14" cy="52" r="3"/><circle cx="114" cy="52" r="3"/>
                <text x="66" y="41" textAnchor="middle">{label}</text>
            </svg>
        </button>
    );
}
