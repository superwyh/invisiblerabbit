import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const distDir = path.join(rootDir, "dist");
const rootCname = path.join(rootDir, "CNAME");
const publicCname = path.join(rootDir, "public", "CNAME");
const distCname = path.join(distDir, "CNAME");
const distNoJekyll = path.join(distDir, ".nojekyll");
const shellCommand = process.platform === "win32" ? process.env.ComSpec || "cmd.exe" : "sh";

function run(command, args = [], options = {}) {
  return execFileSync(command, args, { stdio: "inherit", ...options });
}

function runNpm(scriptName) {
  return process.platform === "win32"
    ? run(shellCommand, ["/d", "/s", "/c", "npm", "run", scriptName])
    : run("npm", ["run", scriptName]);
}

function capture(command, args = []) {
  return execFileSync(command, args, { encoding: "utf-8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

function isGitRepo() {
  try {
    execFileSync("git", ["rev-parse", "--is-inside-work-tree"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function hasOriginRemote() {
  try {
    return capture("git", ["remote", "get-url", "origin"]).length > 0;
  } catch {
    return false;
  }
}

function ensureDistMetaFiles() {
  const source = existsSync(rootCname) ? rootCname : existsSync(publicCname) ? publicCname : null;
  mkdirSync(distDir, { recursive: true });

  if (source) {
    copyFileSync(source, distCname);
    console.log(`CNAME copied to dist from ${path.relative(rootDir, source)}.`);
  } else {
    console.warn("No CNAME file found in project root or public/.");
  }

  writeFileSync(distNoJekyll, "", "utf-8");
  console.log(".nojekyll ensured in dist.");
}

console.log("Building...");
runNpm("build");

console.log("Ensuring GitHub Pages files...");
ensureDistMetaFiles();

if (!isGitRepo()) {
  console.error("No git repository detected. Deployment stopped before push.");
  process.exit(1);
}

if (!hasOriginRemote()) {
  console.error('Git repository detected, but no "origin" remote is configured.');
  process.exit(1);
}

if (path.resolve(capture("git", ["rev-parse", "--show-toplevel"])) !== path.resolve(rootDir)) {
  throw new Error("Deploy only from the site's repository root.");
}
const files = ["index.html", "CNAME", "package.json", "package-lock.json", ".gitignore", "tsconfig.json", "vite.config.ts"];
const folders = ["src/", "public/IMG/", "public/fonts/", "public/exhibitions/", "public/media/", "scripts/", ".github/workflows/"];
function checkStaged() {
  const staged = execFileSync("git", ["diff", "--cached", "--no-renames", "--name-only", "-z"], { encoding: "utf8" }).split("\0").filter(Boolean);
  const unexpected = staged.filter(file => !files.includes(file) && !folders.some(root => file.startsWith(root)));
  if (unexpected.length) throw new Error("Unexpected staged paths: " + unexpected.join(", "));
}
checkStaged();
console.log("Staging website files only...");
run("git", ["add", "--", ...files, ...folders]);
checkStaged();

const hasStagedChanges = (() => {
  try {
    execFileSync("git", ["diff", "--cached", "--quiet"], { stdio: "ignore" });
    return false;
  } catch {
    return true;
  }
})();

if (hasStagedChanges) {
  console.log("Committing changes...");
  run("git", ["commit", "-m", "deploy"]);
} else {
  console.log("No changes to commit.");
}

const currentBranch = capture("git", ["rev-parse", "--abbrev-ref", "HEAD"]);
if (!currentBranch || currentBranch === "HEAD") {
  console.log("Detached HEAD detected. Skipping push.");
  process.exit(0);
}

console.log(`Pushing to origin ${currentBranch}...`);
run("git", ["push", "origin", currentBranch]);
console.log("Deploy done. GitHub Actions will publish to Pages shortly.");
