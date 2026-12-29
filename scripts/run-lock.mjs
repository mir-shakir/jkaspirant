// One sync run at a time. The job is started by the clock (every 2 hours) and by the JKSSB watcher
// (minutes after a new notice), so two runs can overlap; without this they could publish or post twice.
//
//   node scripts/run-lock.mjs take      exit 0: go on. exit 2: another run is still working, run this again.
//   node scripts/run-lock.mjs release   at the very end, whatever happened
//
// The lock is the last commit on the branch claude/run-lock ("held ..." or "free ..."). Pushing is
// fast-forward only, so when two runs try together exactly one wins. A lock older than STALE_MIN
// belongs to a run that died and is taken over. The branch is never deployed (vercel.json).
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { randomUUID } from "node:crypto";

const BRANCH = process.env.RUN_LOCK_BRANCH || "claude/run-lock";
const REF = `refs/remotes/origin/${BRANCH}`;
const STALE_MIN = 25;
const WAIT_MIN = Number(process.env.RUN_LOCK_WAIT_MIN ?? 7); // shorter than one shell call may last
const git = (...a) => execFileSync("git", a, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const attempt = (...a) => { try { return git(...a); } catch { return null; } };
const mine = `${git("rev-parse", "--git-dir")}/run-lock-id`;
const sleep = (s) => new Promise((r) => setTimeout(r, s * 1000));

function current() {
  if (attempt("fetch", "-q", "origin", `+refs/heads/${BRANCH}:${REF}`) === null) return null; // no branch yet
  const [sha, at, message] = git("log", "-1", "--format=%H%n%ct%n%s", REF).split("\n");
  return { sha, message, minutes: (Date.now() / 1000 - Number(at)) / 60 };
}
/** Put a commit on top of `on`; false when someone else was faster (or pushing is not possible). */
function push(on, message) {
  attempt("fetch", "-q", "origin", "main");
  const who = ["-c", "user.name=JK Aspirant sync", "-c", "user.email=noreply@anthropic.com"];
  const sha = git(...who, "commit-tree", "origin/main^{tree}", ...(on ? ["-p", on.sha] : []), "-m", message);
  return attempt("push", "-q", "origin", `${sha}:refs/heads/${BRANCH}`) !== null;
}

const command = process.argv[2];
if (command === "take") {
  const id = randomUUID().slice(0, 8);
  const until = Date.now() + WAIT_MIN * 60_000;
  let failed = 0;
  for (;;) {
    const now = current();
    const held = now?.message.startsWith("held") && now.minutes < STALE_MIN;
    if (!held) {
      if (push(now, `held ${id}`)) {
        writeFileSync(mine, id);
        console.log(now?.message.startsWith("held") ? "lock taken over from a run that never finished" : "lock taken");
        process.exit(0);
      }
      // Lost the race: the branch moved. If it did not move, pushing itself fails: don't stop the news for that.
      if (current()?.sha === now?.sha && ++failed === 3) {
        console.log("lock not available (push refused): go on without it, and say so in the report");
        process.exit(0);
      }
      continue;
    }
    if (Date.now() >= until) {
      console.log(`another run has been working for ${Math.round(now.minutes)} min: run this again`);
      process.exit(2);
    }
    await sleep(15);
  }
} else if (command === "release") {
  const id = existsSync(mine) ? readFileSync(mine, "utf8") : null;
  const now = id && current();
  if (now && now.message === `held ${id}`) console.log(push(now, `free ${id}`) ? "lock released" : `lock not released: it ends by itself after ${STALE_MIN} min`);
  else console.log("nothing to release");
  if (id) rmSync(mine);
} else {
  console.error("use: run-lock.mjs take | release");
  process.exit(1);
}
