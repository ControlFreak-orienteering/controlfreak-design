#!/usr/bin/env node
// Says whether every app's site runs the latest `main`: reads https://<app>/version.json
// (written at build time by write-version.mjs) and compares its commit with `main` on
// GitHub. Run from this package's root, with the GitHub CLI signed in:
//
//   node scripts/check-deploys.mjs
//
// Sites published before they had version.json are read from Lovable's own script in the
// start page instead, which names the published commit in `data-commit-sha`.
//
// It also warns when Lovable's script has click tracking or session recording switched on
// (see `trackingOn`). Neither should be: click tracking was found on in every app on
// 2026-12-13 without anyone having noticed, and Henrik is switching it off.
//
// A site counts as current when the newer commits on `main` only touch files that are not
// part of the build (see NOT_BUILT), such as the work-in-progress table the bot updates.
import { execFileSync } from "node:child_process";
import { pathToFileURL } from "node:url";

const ORG = "ControlFreak-orienteering";

/** Each app's site and its repository in the organisation. */
export const APPS = [
  { host: "controlfreak.se", repo: "controlfreak-homebase" },
  { host: "course.controlfreak.se", repo: "orienteer-mapper-viewer" },
  { host: "run.controlfreak.se", repo: "virtual-orienteering-controls" },
  { host: "event.controlfreak.se", repo: "orienteer-joy-hub" },
  { host: "start.controlfreak.se", repo: "ticking-reminder" },
  { host: "diff.controlfreak.se", repo: "controlfreak-diff" },
  { host: "convert.controlfreak.se", repo: "controlfreak-convert" },
  { host: "review.controlfreak.se", repo: "controlfreak-review" },
  { host: "live.controlfreak.se", repo: "controlfreak-live" },
];

/** Files no app builds from: GitHub's own files and the notes for developers and agents. */
const NOT_BUILT = [
  /^\.github\//,
  /^(AGENTS|CLAUDE|SUGGESTIONS|WORK_IN_PROGRESS|MANUAL_TESTS|README|roadmap)\.md$/,
];

/** Whether a change to `path` (relative to the repo's root) can change the site. */
export function isBuilt(path) {
  return !NOT_BUILT.some((pattern) => pattern.test(path));
}

/**
 * Compares a site with `main`.
 *
 * @param {{ commit: string | null } | null} deployed - The site's version.json, or null
 *   when the site has none.
 * @param {string} main - The commit `main` points to.
 * @param {{ ahead_by: number, files: { filename: string }[] } | null} compare - GitHub's
 *   comparison of the deployed commit with `main`, or null when it was not needed.
 * @returns {{ ok: boolean, text: string }}
 */
export function deployStatus(deployed, main, compare) {
  if (!deployed) return { ok: false, text: "no version.json and no commit in the page" };
  if (!deployed.commit) return { ok: false, text: "built without git, commit unknown" };
  if (deployed.commit === main) return { ok: true, text: "latest" };
  if (!compare) return { ok: false, text: `runs ${deployed.commit.slice(0, 7)}, not on main` };
  const built = compare.files.filter((f) => isBuilt(f.filename));
  if (compare.ahead_by > 0 && built.length === 0) {
    return { ok: true, text: `latest (main is ${compare.ahead_by} ahead, nothing built)` };
  }
  return {
    ok: false,
    text: `${compare.ahead_by} commit(s) behind, ${built.length} built file(s) changed`,
  };
}

/** The commit Lovable's injected script names in a page, or null. */
export function lovableCommit(html) {
  return html.match(/data-commit-sha="([0-9a-f]{40})"/)?.[1] ?? null;
}

/**
 * What Lovable's injected script records in a page beyond page views, read from the
 * attributes on its script tag.
 *
 * - `data-autocapture="1"`: every click on a button, link or field ("Click tracking" in
 *   the project's settings in Lovable).
 * - `data-replay-sample-rate` or `data-replay-crash-sample-rate` above 0: recordings of
 *   whole sessions. Any other `data-replay` attribute does not switch it on.
 *
 * @param {string} html - The start page.
 * @returns {string[]} What is switched on, empty when nothing is.
 */
export function trackingOn(html) {
  const on = [];
  if (/\sdata-autocapture="1"/.test(html)) on.push("click tracking");
  const rates = html.matchAll(/\sdata-replay-(?:crash-)?sample-rate="([^"]*)"/g);
  if ([...rates].some(([, rate]) => Number(rate) > 0)) on.push("session recording");
  return on;
}

function gh(...args) {
  return JSON.parse(execFileSync("gh", ["api", ...args], { stdio: ["ignore", "pipe", "pipe"] }));
}

/** Fetches a path from a site, past any cache on the way (fresh query string, no-cache). */
function fetchFresh(host, path) {
  return fetch(`https://${host}${path}?t=${Date.now()}`, { headers: { "cache-control": "no-cache" } });
}

async function checkApp({ host, repo }) {
  let deployed = null;
  let html = null;
  try {
    const page = await fetchFresh(host, "/");
    if (page.ok) html = await page.text();
  } catch {
    // Unreachable: reported below as not checked.
  }
  try {
    const response = await fetchFresh(host, "/version.json");
    const type = response.headers.get("content-type") ?? "";
    if (response.ok && type.includes("json")) deployed = await response.json();
  } catch {
    // Unreachable: reported below as no version.json.
  }
  if (!deployed && html) {
    const commit = lovableCommit(html);
    if (commit) deployed = { commit, source: "Lovable" };
  }
  const main = gh(`repos/${ORG}/${repo}/commits/main`).sha;
  let compare = null;
  if (deployed?.commit && deployed.commit !== main) {
    try {
      compare = gh(`repos/${ORG}/${repo}/compare/${deployed.commit}...${main}`);
    } catch {
      compare = null;
    }
  }
  const tracking = html === null ? null : trackingOn(html);
  return { host, deployed, tracking, ...deployStatus(deployed, main, compare) };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const results = await Promise.all(APPS.map(checkApp));
  for (const r of results) {
    const when = r.deployed?.built
      ? ` (built ${r.deployed.built.slice(0, 16).replace("T", " ")} UTC)`
      : r.deployed?.source
        ? ` (from ${r.deployed.source}'s script)`
        : "";
    console.log(`${r.ok ? "✓" : "✗"} ${r.host.padEnd(24)} ${r.text}${when}`);
    if (r.tracking === null) {
      console.log(`  ! start page not read, click tracking not checked`);
    } else if (r.tracking.length > 0) {
      console.log(`  ! ${r.tracking.join(" and ")} is on in Lovable; switch it off in the project`);
    }
  }
  process.exitCode = results.every((r) => r.ok && r.tracking?.length === 0) ? 0 : 1;
}
