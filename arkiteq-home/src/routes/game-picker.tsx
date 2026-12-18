import React, {useEffect, useMemo, useRef, useState} from "react";
import {toBlob} from "html-to-image";
import DefaultLayout from "../components/layouts/default-layout";
import {Dial, DialOption, LED_COUNT, LedStrip, Lever, LitButton, Paddle, PlateButton, SmallPlateButton} from "../components/picker-controls";
import {
    DEFAULT_PICKER_FILTERS,
    formatGameMode,
    GameMode,
    getWeightBand,
    WeightBand,
    GameTag,
    getBggUrl,
    getDisplayTags,
    getGames,
    isNeutral,
    getLitLeds,
    pickGames,
    PickerFilters,
} from "../scripts/games";
import "../styles/game-picker.css";
import {getProfile} from "../scripts/portfolio";
import poweredByBgg from "../images/bgg/powered-by-bgg-reversed-rgb.svg";

const PLAYER_OPTIONS: DialOption<number | null>[] = [
    {label: "Any", value: null},
    ...[1, 2, 3, 4, 5, 6, 7].map(n => ({label: `${n}`, value: n})),
    {label: "8+", value: 8},
];

const DURATION_OPTIONS: DialOption<number | null>[] = [
    {label: "Any", value: null},
    ...[180, 120, 90, 60, 45, 30].map(n => ({label: `≤${n}`, value: n})),
];

const MODE_OPTIONS: DialOption<GameMode>[] = [
    {label: "Coop", value: "coop"},
    {label: "Both", value: "both"},
    {label: "Comp", value: "comp"},
];

const WEIGHT_OPTIONS: DialOption<WeightBand>[] = [
    {label: "Any", value: "any"},
    {label: "Light", value: "light"},
    {label: "Medium", value: "medium"},
    {label: "Heavy", value: "heavy"},
];

/** Tag buttons, in panel order, with the short code printed on each button. */
const TAG_BUTTONS: {tag: GameTag; code: string}[] = [
    {tag: "Card Game", code: "CRD"},
    {tag: "Deck Building", code: "DBK"},
    {tag: "Bluffing", code: "BLF"},
    {tag: "Deduction", code: "DED"},
    {tag: "Trick Taking", code: "TRK"},
    {tag: "Campaign", code: "CMP"},
    {tag: "Dungeon Crawler", code: "DNG"},
    {tag: "Party", code: "PTY"},
    {tag: "Pandemic", code: "PAN"},
    {tag: "Victory points", code: "VP"},
];

function slugify(text: string) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

/** Shares the image where the device can (WhatsApp on phones), otherwise downloads it. */
async function shareOrDownload(blob: Blob, fileName: string) {
    const file = new File([blob], fileName, {type: "image/png"});
    if (navigator.canShare?.({files: [file]})) {
        try {
            await navigator.share({files: [file], title: "Game Picker"});
            return;
        } catch (error) {
            if ((error as DOMException).name === "AbortError") return;
        }
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(url);
}

/** Phone landscape: the media query that switches the panel to its wide, low layout. */
const PHONE_LANDSCAPE = "(orientation: landscape) and (max-height: 500px)";
/** Phone portrait: the compact, stacked layout. */
const PHONE_PORTRAIT = "(max-width: 759px) and (orientation: portrait)";

/**
 * On phones the visible height can be smaller than the panel (e.g. Firefox's
 * bottom address bar), so the panel is scaled down to fit the height the browser shows.
 */
type LockableOrientation = ScreenOrientation & {lock?: (orientation: "portrait" | "landscape") => Promise<void>};

/** Phones only, where the browser can lock the orientation (it needs full screen for that: Android Chrome and Firefox). */
function canRotate() {
    const orientation = screen.orientation as LockableOrientation | undefined;
    return typeof orientation?.lock === "function"
        && typeof document.documentElement.requestFullscreen === "function"
        && window.matchMedia("(pointer: coarse)").matches;
}

/** Turns the picker to the other orientation, in full screen; leaving full screen unlocks it again. */
function RotateButton() {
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
        <button type="button" className="picker-rotate" onClick={rotate} aria-label="Rotate the screen" title="Rotate the screen">
            <svg viewBox="0 0 32 24" aria-hidden="true">
                <rect x="9" y="3" width="14" height="18" rx="2"/>
                <path d="M3 9 A9 9 0 0 1 8 4.5 M3 9 L2.4 5.2 M3 9 L6.8 8.4"/>
                <path d="M29 15 A9 9 0 0 1 24 19.5 M29 15 L29.6 18.8 M29 15 L25.2 15.6"/>
            </svg>
            <span>Rotate</span>
        </button>
    );
}

function useFitPanelToHeight(panelRef: React.RefObject<HTMLDivElement | null>) {
    useEffect(() => {
        const panel = panelRef.current;
        if (!panel || typeof window.matchMedia !== "function") return;
        const query = window.matchMedia(`${PHONE_LANDSCAPE}, ${PHONE_PORTRAIT}`);
        const fit = () => {
            panel.style.removeProperty("--picker-zoom");
            panel.style.removeProperty("--picker-extra");
            if (!query.matches) return;
            // The page scrolls inside #main-content, whose bottom can sit above the visible
            // height (Chrome keeps the area behind the gesture bar for the safe-area inset).
            const scroller = panel.closest<HTMLElement>("#main-content");
            const scrollerBottom = scroller
                ? scroller.getBoundingClientRect().top + scroller.clientHeight
                : Infinity;
            const visible = Math.min(window.visualViewport?.height ?? window.innerHeight, scrollerBottom);
            const top = panel.getBoundingClientRect().top + (scroller?.scrollTop ?? window.scrollY);
            // The footer must fit too, so the page never scrolls: a touch that
            // misses a dial would otherwise scroll instead of turning it.
            const footer = panel.parentElement?.querySelector<HTMLElement>(".game-picker__footer")?.offsetHeight ?? 0;
            const available = visible - top - 8 - footer;
            const natural = panel.offsetHeight;
            if (natural > 0 && available > natural && window.matchMedia(PHONE_PORTRAIT).matches) {
                // Room to spare: spread the rows so the panel reaches the footer.
                let extra = Math.min(available - natural, 120);
                panel.style.setProperty("--picker-extra", `${extra}px`);
                // Rounding can still leave a pixel or two of scroll: take it back.
                const overflow = scroller ? scroller.scrollHeight - scroller.clientHeight : 0;
                if (overflow > 0) {
                    extra = Math.max(0, extra - overflow - 2);
                    panel.style.setProperty("--picker-extra", `${extra}px`);
                }
            } else if (natural > 0 && available < natural) {
                // Scaling down widens the columns, which can make the panel taller: settle in a few steps.
                let zoom = available / natural;
                for (let step = 0; step < 3; step++) {
                    panel.style.setProperty("--picker-zoom", String(zoom));
                    const shown = panel.offsetHeight * zoom;
                    if (shown <= available) break;
                    zoom *= available / shown;
                }
                panel.style.setProperty("--picker-zoom", String(Math.max(0.6, zoom)));
            }
        };
        fit();
        // Fit again when the content changes height, e.g. once the web font has loaded.
        let lastHeight = panel.offsetHeight;
        const observer = typeof ResizeObserver === "function" ? new ResizeObserver(() => {
            if (Math.abs(panel.offsetHeight - lastHeight) < 3) return;
            fit();
            lastHeight = panel.offsetHeight;
        }) : null;
        observer?.observe(panel);
        query.addEventListener?.("change", fit);
        window.addEventListener("resize", fit);
        window.visualViewport?.addEventListener("resize", fit);
        return () => {
            observer?.disconnect();
            query.removeEventListener?.("change", fit);
            window.removeEventListener("resize", fit);
            window.visualViewport?.removeEventListener("resize", fit);
        };
    }, [panelRef]);
}

/** While the picker is open, "Add to home screen" makes a shortcut to the picker, not the home page. */
function usePickerManifest() {
    useEffect(() => {
        const link = document.querySelector<HTMLLinkElement>('link[rel="manifest"]');
        if (!link) return;
        const original = link.getAttribute("href");
        link.setAttribute("href", "/game-picker.webmanifest");
        return () => {
            if (original && original !== "/game-picker.webmanifest") link.setAttribute("href", original);
            else link.setAttribute("href", "/manifest.json");
        };
    }, []);
}

function GamePicker() {
    const games = useMemo(() => getGames(), []);
    const [filters, setFilters] = useState<PickerFilters>(DEFAULT_PICKER_FILTERS);
    const [position, setPosition] = useState(0);
    const [saving, setSaving] = useState(false);
    const panelRef = useRef<HTMLDivElement>(null);
    const displayRef = useRef<HTMLDivElement>(null);
    useFitPanelToHeight(panelRef);
    usePickerManifest();

    // In neutral (nothing set yet) there are no results to browse.
    const neutral = isNeutral(filters);
    const results = useMemo(() => neutral ? [] : pickGames(games, filters), [games, filters, neutral]);
    const current = results[position];

    const updateFilters = (changes: Partial<PickerFilters>) => {
        setFilters({...filters, ...changes});
        setPosition(0);
    };

    const toggleTag = (tag: GameTag) => updateFilters({
        tags: filters.tags.includes(tag) ? filters.tags.filter(t => t !== tag) : [...filters.tags, tag],
    });

    const savePanel = async () => {
        const panel = panelRef.current;
        const display = displayRef.current;
        if (!panel || !display || !current) return;
        setSaving(true);
        panel.classList.add("is-exporting");
        try {
            // The image is just the display with the pick, without its BGG link.
            const blob = await toBlob(display, {
                pixelRatio: 2,
                backgroundColor: "#021410",
                filter: node => !(node instanceof Element && node.classList.contains("picker-display__bgg")),
            });
            if (blob) {
                await shareOrDownload(blob, `game-picker-${slugify(current.title + " " + (current.subtitle ?? ""))}.png`);
            }
        } finally {
            panel.classList.remove("is-exporting");
            setSaving(false);
        }
    };

    // A tag that would leave no games with the current settings can't be turned on.
    const blockedTags = useMemo(() => new Set(TAG_BUTTONS
        .map(({tag}) => tag)
        .filter(tag => !filters.tags.includes(tag)
            && pickGames(games, {...filters, tags: [...filters.tags, tag]}).length === 0)),
    [games, filters]);

    // Dial and lever positions that would leave no games are greyed out too (the current one never is).
    const withAvailability = <K extends "players" | "maxDuration" | "mode" | "weight">(
        key: K, options: DialOption<PickerFilters[K]>[],
    ) => options.map(option => ({
        ...option,
        disabled: option.value !== filters[key]
            && pickGames(games, {...filters, [key]: option.value}).length === 0,
    }));
    const playerOptions = useMemo(() => withAvailability("players", PLAYER_OPTIONS), [games, filters]);
    const durationOptions = useMemo(() => withAvailability("maxDuration", DURATION_OPTIONS), [games, filters]);
    const modeOptions = useMemo(() => withAvailability("mode", MODE_OPTIONS), [games, filters]);
    const weightOptions = useMemo(() => withAvailability("weight", WEIGHT_OPTIONS), [games, filters]);

    const tagButton = ({tag, code}: {tag: GameTag; code: string}) => (
        <LitButton key={tag} code={code} label={tag} active={filters.tags.includes(tag)}
                   disabled={blockedTags.has(tag)} onClick={() => toggleTag(tag)}/>
    );

    return (
        <DefaultLayout pageTitle={"Game Picker"} hasBackNavigation={true}>
            <div className="game-picker">
                <div className="picker-panel" ref={panelRef}>
                    <span className="picker-bolt picker-bolt--tl"/><span className="picker-bolt picker-bolt--tr"/>
                    <span className="picker-bolt picker-bolt--bl"/><span className="picker-bolt picker-bolt--br"/>

                    <div className="picker-panel__leds">
                        <LedStrip lit={getLitLeds(current ? position + 1 : 0, results.length, LED_COUNT)}/>
                    </div>

                    <div className="picker-display" aria-live="polite" ref={displayRef}>
                        {!neutral &&
                            <span className="picker-display__count">
                                Match {results.length > 0 ? position + 1 : 0} / {results.length}
                            </span>}
                        {current && (
                            <span className="picker-display__mode">
                                {formatGameMode(current)}
                                {getWeightBand(current) && (
                                    <span className="picker-display__weight">{getWeightBand(current)}</span>
                                )}
                            </span>
                        )}
                        {/* Duration sits in the top row, between the match count and the mode. */}
                        {current && <span className="picker-display__top-duration">~{current.averageDuration} min</span>}
                        {neutral
                            ? <>
                                <div className="picker-display__name picker-display__gear">N</div>
                                <div className="picker-display__duration">Turn a dial or press a button to engage</div>
                              </>
                            : current
                            ? <>
                                <div className={"picker-display__name" + (current.title.length > 22 ? " is-long" : "")}>{current.title}</div>
                                {current.subtitle && <div className="picker-display__subtitle">{current.subtitle}</div>}
                                {getDisplayTags(current).length > 0 &&
                                    <div className="picker-display__tags">
                                        {getDisplayTags(current).map((tag, i) => (
                                            <React.Fragment key={tag}>
                                                {i > 0 && <span className="picker-display__sep" aria-hidden="true"> // </span>}
                                                <span className={filters.tags.includes(tag) ? "is-match" : ""}>{tag}</span>
                                            </React.Fragment>
                                        ))}
                                    </div>}
                                {getBggUrl(current) &&
                                    <a className="picker-display__bgg" href={getBggUrl(current)!} target="_blank" rel="noreferrer">BGG ↗</a>}
                              </>
                            : <>
                                <div className="picker-display__name">No match</div>
                                <div className="picker-display__duration">Try other settings</div>
                              </>}
                    </div>

                    <div className="picker-panel__players">
                        <Dial label="Players" options={playerOptions} value={filters.players}
                              onChange={players => updateFilters({players})}/>
                    </div>
                    <div className="picker-panel__mode">
                        <Lever label="Mode" options={modeOptions} value={filters.mode}
                               onChange={mode => updateFilters({mode})}/>
                        <Lever label="Weight" className="picker-lever--weight" options={weightOptions}
                               value={filters.weight} onChange={weight => updateFilters({weight})}/>
                    </div>
                    <div className="picker-panel__duration">
                        <Dial label="Avg minutes" options={durationOptions} value={filters.maxDuration}
                              onChange={maxDuration => updateFilters({maxDuration})}/>
                    </div>

                    <div className="picker-tags" role="group" aria-label="Tags">
                        <div className="picker-tags__group picker-tags__group--a">{TAG_BUTTONS.slice(0, 5).map(tagButton)}</div>
                        <div className="picker-tags__group picker-tags__group--b">{TAG_BUTTONS.slice(5).map(tagButton)}</div>
                    </div>

                    <div className="picker-actions">
                        <Paddle small side="left" label="RESET" title="Reset all settings" disabled={neutral}
                                onClick={() => { setFilters(DEFAULT_PICKER_FILTERS); setPosition(0); }}/>
                        <div className="picker-reset">
                            <SmallPlateButton label="RANDOM" title="Jump to a random match" disabled={results.length < 2}
                                              onClick={() => setPosition((position + 1 + Math.floor(Math.random() * (results.length - 1))) % results.length)}/>
                        </div>
                        <Paddle small side="right" label="" title="Not in use yet" disabled onClick={() => {}}/>
                        <Paddle side="left" label="PREV" title="Previous game" disabled={position === 0}
                                onClick={() => setPosition(position - 1)}/>
                        <PlateButton label="PICK" title="Save this pick as an image" disabled={!current || saving} onClick={savePanel}/>
                        <Paddle side="right" label="NEXT" title="Next game" disabled={position >= results.length - 1}
                                onClick={() => setPosition(position + 1)}/>
                    </div>
                </div>

                {/* Required by the BGG XML API terms once BGG data (e.g. "Best" player counts) feeds the picker. */}
                <footer className="game-picker__footer">
                    <span>© {new Date().getFullYear()} {getProfile().name}</span>
                    <RotateButton/>
                    <a className="powered-by-bgg" href="https://boardgamegeek.com" target="_blank" rel="noreferrer">
                        <img src={poweredByBgg} alt="Powered by BGG"/>
                    </a>
                </footer>
            </div>
        </DefaultLayout>
    );
}

export default GamePicker;
