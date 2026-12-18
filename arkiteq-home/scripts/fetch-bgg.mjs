// Fetches BoardGameGeek data for every game in src/scripts/games.ts and caches it in
// src/data/bgg.json. Runs only in the "Refresh BGG data" GitHub Action, with the token
// from the BGG_API_TOKEN secret. The site reads the JSON file and never calls BGG.
//
// BGG XML API terms: https://boardgamegeek.com/using_the_xml_api
// - token stays server side, few requests (20 ids per request), results cached in the repo.

import {readFileSync, writeFileSync, appendFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {dirname, join} from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const gamesFile = join(root, "src/scripts/games.ts");
const outFile = join(root, "src/data/bgg.json");
const API = "https://boardgamegeek.com/xmlapi2/thing";
const BATCH = 20;

const token = process.env.BGG_API_TOKEN;

const sleep = ms => new Promise(r => setTimeout(r, ms));

/** Games as listed in games.ts: id plus the values we keep by hand, for the report. */
function readGames() {
    const src = readFileSync(gamesFile, "utf8");
    const games = [];
    for (const line of src.split("\n")) {
        const id = line.match(/bggId: (\d+)/);
        if (!id) continue;
        const title = line.match(/title: "((?:[^"\\]|\\.)*)"/)?.[1];
        const subtitle = line.match(/subtitle: "((?:[^"\\]|\\.)*)"/)?.[1];
        games.push({
            bggId: Number(id[1]),
            title: subtitle ? `${title}: ${subtitle}` : title,
            minPlayers: Number(line.match(/minPlayers: (\d+)/)?.[1]),
            maxPlayers: Number(line.match(/maxPlayers: (\d+)/)?.[1]),
            averageDuration: Number(line.match(/averageDuration: (\d+)/)?.[1]),
        });
    }
    return games;
}

async function fetchBatch(ids) {
    const url = `${API}?id=${ids.join(",")}&stats=1`;
    for (let attempt = 1; attempt <= 6; attempt++) {
        const res = await fetch(url, {headers: {Authorization: `Bearer ${token}`}});
        if (res.status === 200) return res.text();
        // 202: request queued by BGG; 429/5xx: slow down. Back off and retry.
        if ([202, 429, 500, 502, 503, 504].includes(res.status)) {
            const wait = 5000 * attempt;
            console.log(`BGG answered ${res.status}, retrying in ${wait / 1000}s`);
            await sleep(wait);
            continue;
        }
        throw new Error(`BGG answered ${res.status} for ${url.replace(/id=[^&]+/, "id=…")}`);
    }
    throw new Error("BGG kept the request queued; try again later.");
}

const attr = (xml, tag, name = "value") =>
    xml.match(new RegExp(`<${tag}\\b[^>]*\\b${name}="([^"]*)"`))?.[1];

/** "Best with 2 players", "Best with 3–4 players", "Best with 1, 3 players" -> [2], [3, 4], [1, 3] */
export function parseBestWith(text) {
    if (!text) return [];
    const counts = new Set();
    for (const part of text.replace(/[^\d,–-]/g, " ").split(",")) {
        const range = part.trim().match(/^(\d+)\s*[–-]\s*(\d+)$/);
        if (range) {
            for (let n = Number(range[1]); n <= Number(range[2]); n++) counts.add(n);
        } else if (/^\d+$/.test(part.trim())) {
            counts.add(Number(part.trim()));
        }
    }
    return [...counts].sort((a, b) => a - b);
}

/** Fallback when there is no poll summary: counts whose "Best" votes beat the other two answers. */
function bestFromPoll(item) {
    const poll = item.match(/<poll name="suggested_numplayers"[\s\S]*?<\/poll>/)?.[0];
    if (!poll) return [];
    const best = [];
    for (const m of poll.matchAll(/<results numplayers="(\d+)">([\s\S]*?)<\/results>/g)) {
        const votes = name => Number(m[2].match(new RegExp(`value="${name}" numvotes="(\\d+)"`))?.[1] ?? 0);
        const b = votes("Best"), r = votes("Recommended"), n = votes("Not Recommended");
        if (b > 0 && b > r && b > n) best.push(Number(m[1]));
    }
    return best;
}

const decode = text => text
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

export function parseItem(item) {
    const summary = item.match(/<poll-summary name="suggested_numplayers"[\s\S]*?<\/poll-summary>/)?.[0] ?? "";
    const bestWith = summary.match(/name="bestwith" value="([^"]*)"/)?.[1];
    const best = bestWith ? parseBestWith(bestWith) : bestFromPoll(item);
    const weight = Number(attr(item, "averageweight"));
    return {
        name: decode(item.match(/<name type="primary"[^>]*value="([^"]*)"/)?.[1] ?? ""),
        minPlayers: Number(attr(item, "minplayers")),
        maxPlayers: Number(attr(item, "maxplayers")),
        playingTime: Number(attr(item, "playingtime")),
        bestPlayers: best,
        weight: weight > 0 ? Math.round(weight * 100) / 100 : null,
    };
}

async function main() {
    if (!token) {
        console.error("BGG_API_TOKEN is not set.");
        process.exit(1);
    }
    const games = readGames();
    const ids = [...new Set(games.map(g => g.bggId))];
    const data = {};
    for (let i = 0; i < ids.length; i += BATCH) {
        const xml = await fetchBatch(ids.slice(i, i + BATCH));
        for (const m of xml.matchAll(/<item\b[^>]*\bid="(\d+)"[\s\S]*?<\/item>/g)) {
            data[m[1]] = parseItem(m[0]);
        }
        if (i + BATCH < ids.length) await sleep(5000);
    }

    const sorted = Object.fromEntries(Object.keys(data).sort((a, b) => a - b).map(k => [k, data[k]]));
    writeFileSync(outFile, JSON.stringify({
        source: "BoardGameGeek XML API (https://boardgamegeek.com)",
        fetchedAt: new Date().toISOString().slice(0, 10),
        games: sorted,
    }, null, 2) + "\n");

    // Report for the person: what BGG says versus the values kept by hand in games.ts.
    const rows = [];
    const missing = [];
    for (const g of games) {
        const b = data[g.bggId];
        if (!b) { missing.push(`${g.title} (${g.bggId})`); continue; }
        const diffs = [];
        if (b.minPlayers !== g.minPlayers || b.maxPlayers !== g.maxPlayers)
            diffs.push(`players ${g.minPlayers}–${g.maxPlayers} → ${b.minPlayers}–${b.maxPlayers}`);
        if (b.playingTime && b.playingTime !== g.averageDuration)
            diffs.push(`duration ${g.averageDuration} → ${b.playingTime} min`);
        rows.push(`| ${g.title} | ${b.name} | ${b.bestPlayers.join(", ") || "–"} | ${b.weight ?? "–"} | ${diffs.join("; ") || "same"} |`);
    }
    const report = [
        `## BGG data (${Object.keys(data).length} of ${ids.length} games)`,
        missing.length ? `\n**Not found on BGG:** ${missing.join(", ")}\n` : "",
        "| Game | BGG name | Best | Weight | games.ts vs BGG |",
        "| --- | --- | --- | --- | --- |",
        ...rows,
    ].join("\n");
    console.log(report);
    if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + "\n");
    if (missing.length) process.exitCode = 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
