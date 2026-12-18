import React, {useRef} from "react";

/*
 * Controls for the Game Picker panel, styled after a racing steering wheel:
 * rotary dials, a three-position lever, lit buttons, shift paddles and rev-light LEDs.
 */

export interface DialOption<T> {
    label: string;
    value: T;
    /** Greyed out and skipped: choosing it would leave no games. */
    disabled?: boolean;
}

/** Next selectable position from `index`, moving `by` steps (wraps around). */
function nextEnabled<T>(options: DialOption<T>[], index: number, by: number) {
    for (let i = 1; i <= options.length; i++) {
        const candidate = (index + by * i + options.length * options.length) % options.length;
        if (!options[candidate].disabled) return candidate;
    }
    return index;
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
    const turn = (by: number) => onChange(options[nextEnabled(options, index, by)].value);

    // Dragging the knob turns it to the nearest position; a plain click still turns it one step.
    const faceRef = useRef<HTMLDivElement>(null);
    const drag = useRef({active: false, moved: false, x: 0, y: 0});
    const indexAtPointer = (e: React.PointerEvent) => {
        const rect = faceRef.current!.getBoundingClientRect();
        const dx = e.clientX - (rect.left + rect.width / 2);
        const dy = e.clientY - (rect.top + rect.height / 2);
        const angle = Math.atan2(dx, -dy) * 180 / Math.PI;
        const clamped = Math.min(sweep / 2, Math.max(-sweep / 2, angle));
        return step === 0 ? 0 : Math.round((clamped + sweep / 2) / step);
    };
    const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
        drag.current = {active: true, moved: false, x: e.clientX, y: e.clientY};
        e.currentTarget.setPointerCapture?.(e.pointerId);
    };
    const onPointerMove = (e: React.PointerEvent) => {
        const state = drag.current;
        if (!state.active) return;
        if (!state.moved && Math.hypot(e.clientX - state.x, e.clientY - state.y) < 6) return;
        state.moved = true;
        const next = indexAtPointer(e);
        if (next !== index && !options[next].disabled) onChange(options[next].value);
    };
    const onPointerUp = () => { drag.current.active = false; };

    return (
        <div className="picker-dial">
            <div className="picker-dial__face" role="radiogroup" aria-label={label} ref={faceRef}>
                {options.map((option, i) => (
                    <React.Fragment key={option.label}>
                        <span
                            className={"picker-dial__tick" + (i === index ? " is-active" : "") + (option.disabled ? " is-disabled" : "")}
                            style={{...at(i, 31), transform: `translate(-50%, -50%) rotate(${angleOf(i)}deg)`}}
                            aria-hidden="true"/>
                        <button
                            type="button"
                            role="radio"
                            aria-checked={i === index}
                            className={"picker-dial__label" + (i === index ? " is-active" : "")}
                            style={at(i, 45)}
                            disabled={option.disabled}
                            onClick={() => onChange(option.value)}>
                            {option.label}
                        </button>
                    </React.Fragment>
                ))}
                <button
                    type="button"
                    className="picker-dial__knob"
                    aria-label={`Turn ${label}`}
                    onPointerDown={onPointerDown}
                    onPointerMove={onPointerMove}
                    onPointerUp={onPointerUp}
                    onPointerCancel={onPointerUp}
                    onClick={() => {
                        // A drag already chose the position.
                        if (drag.current.moved) { drag.current.moved = false; return; }
                        turn(1);
                    }}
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
    /** Extra class for a differently coloured lever, e.g. "picker-lever--weight". */
    className?: string;
    options: DialOption<T>[];
    value: T;
    onChange: (value: T) => void;
}

/** Sliding lever with one detent per option; exactly one position is always selected. */
export function Lever<T>({label, className, options, value, onChange}: LeverProps<T>) {
    const index = Math.max(0, options.findIndex(option => option.value === value));
    const share = 100 / options.length;

    // The thumb can be dragged along the track; it snaps to the nearest detent.
    const trackRef = useRef<HTMLDivElement>(null);
    const dragging = useRef(false);
    const moveTo = (e: React.PointerEvent) => {
        const rect = trackRef.current!.getBoundingClientRect();
        const ratio = (e.clientX - rect.left) / rect.width;
        const next = Math.min(options.length - 1, Math.max(0, Math.floor(ratio * options.length)));
        if (next !== index && !options[next].disabled) onChange(options[next].value);
    };

    return (
        <div className={"picker-lever" + (className ? " " + className : "")}
             style={{"--lever-count": options.length} as React.CSSProperties}>
            <div className="picker-caption picker-lever__caption">{label}</div>
            <div
                className="picker-lever__track"
                style={{gridTemplateColumns: `repeat(${options.length}, 1fr)`}}
                role="radiogroup"
                aria-label={label}
                ref={trackRef}
                onPointerDown={e => { dragging.current = true; e.currentTarget.setPointerCapture?.(e.pointerId); moveTo(e); }}
                onPointerMove={e => { if (dragging.current) moveTo(e); }}
                onPointerUp={() => { dragging.current = false; }}
                onPointerCancel={() => { dragging.current = false; }}>
                {options.map((option, i) => (
                    <button
                        key={option.label}
                        type="button"
                        role="radio"
                        aria-checked={i === index}
                        aria-label={option.label}
                        className="picker-lever__slot"
                        disabled={option.disabled}
                        onClick={() => onChange(option.value)}/>
                ))}
                <span
                    className="picker-lever__thumb"
                    style={{left: `${index * share + share / 2}%`}}
                    aria-hidden="true"/>
            </div>
            <div className="picker-lever__labels" aria-hidden="true"
                 style={{gridTemplateColumns: `repeat(${options.length}, 1fr)`}}>
                {options.map((option, i) => (
                    <button
                        key={option.label}
                        type="button"
                        tabIndex={-1}
                        className={i === index ? "is-active" : ""}
                        disabled={option.disabled}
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
    /** Off and greyed out: turning it on would leave no games. */
    disabled?: boolean;
    onClick: () => void;
}

/** Round button that lights up when on, with its full name underneath. */
export function LitButton({code, label, active, disabled = false, onClick}: LitButtonProps) {
    return (
        <button
            type="button"
            className={"picker-lit" + (active ? " is-active" : "")}
            aria-pressed={active}
            aria-label={label}
            disabled={disabled}
            title={disabled ? "No games with this and the current settings" : undefined}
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
export function Paddle({side, label, title, disabled, onClick, small}: PaddleProps & {small?: boolean}) {
    const boltX = side === "left" ? 102 : 18;
    return (
        <button type="button" className={"picker-paddle" + (small ? " picker-paddle--small" : "")} disabled={disabled} onClick={onClick} aria-label={title}>
            <svg viewBox="0 0 120 80" aria-hidden="true"
                 preserveAspectRatio={small ? (side === "left" ? "xMinYMid meet" : "xMaxYMid meet") : undefined}>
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

/** Small octagonal plate, for secondary actions such as reset. */
export function SmallPlateButton({label, title, onClick, disabled, wide}: {label: string; title: string; onClick: () => void; disabled?: boolean; wide?: boolean}) {
    // The wide plate is as wide as the PICK plate above which it sits, at the same height.
    const w = wide ? 154 : 100;
    return (
        <button type="button" className={"picker-plate picker-plate--small" + (wide ? " picker-plate--wide" : "")} onClick={onClick} disabled={disabled} aria-label={title} title={title}>
            <svg viewBox={`0 0 ${w} 36`} aria-hidden="true">
                <path d={`M9 2 H${w - 9} L${w - 2} 9 V27 L${w - 9} 34 H9 L2 27 V9 Z`}/>
                <circle cx="11" cy="18" r="2.5"/><circle cx={w - 11} cy="18" r="2.5"/>
                <text x={w / 2} y="23" textAnchor="middle">{label}</text>
            </svg>
        </button>
    );
}
