import React, {useState} from "react";

type LockableOrientation = ScreenOrientation & {lock?: (orientation: "portrait" | "landscape") => Promise<void>};

/** Phones only, where the browser can lock the orientation (it needs full screen for that: Android Chrome and Firefox). */
function canRotate() {
    const orientation = screen.orientation as LockableOrientation | undefined;
    return typeof orientation?.lock === "function"
        && typeof document.documentElement.requestFullscreen === "function"
        && window.matchMedia("(pointer: coarse)").matches;
}

/** Turns the page to the other orientation, in full screen; leaving full screen unlocks it again. */
export default function RotateButton() {
    const [supported] = useState(canRotate);
    if (!supported) return null;
    const rotate = async () => {
        const orientation = screen.orientation as LockableOrientation;
        const target = orientation.type.startsWith("portrait") ? "landscape" : "portrait";
        try {
            if (!document.fullscreenElement) await document.documentElement.requestFullscreen({navigationUI: "hide"});
            await orientation.lock?.(target);
        } catch {
            // The browser refused (no full screen or no lock): nothing to undo.
        }
    };
    return (
        <button type="button" className="rotate-button" onClick={rotate} aria-label="Rotate the screen" title="Rotate the screen">
            <svg viewBox="0 0 32 24" aria-hidden="true">
                <rect x="9" y="3" width="14" height="18" rx="2"/>
                <path d="M3 9 A9 9 0 0 1 8 4.5 M3 9 L2.4 5.2 M3 9 L6.8 8.4"/>
                <path d="M29 15 A9 9 0 0 1 24 19.5 M29 15 L29.6 18.8 M29 15 L25.2 15.6"/>
            </svg>
        </button>
    );
}
