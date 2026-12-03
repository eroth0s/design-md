#!/usr/bin/env node
/**
 * Design Architect Hook & Fidelity Auditor
 *
 * Modes:
 *   --brief          Emit active .design-system context for SessionStart hooks.
 *   --match-prompt   Read hook JSON from stdin; emit reminder only for UI/design prompts.
 *   --audit [dir]    Scan project UI files for font fallback or shallow-transfer drift.
 */

import fs from "node:fs";
import path from "node:path";

const DESIGN_DIR_NAME = ".design-system";
const UI_PROMPT_PATTERN =
  /ui|ux|design|font|theme|css|tailwind|style|layout|component|page|modal|card|nav|button|ออกแบบ|ฟอนต์|ธีม|หน้าเว็บ|ปุ่ม|การ์ด|สี/i;
const SOURCE_EXTENSIONS = new Set([".css", ".scss", ".tsx", ".jsx", ".html", ".vue", ".svelte"]);
const IGNORE_DIRS = new Set(["node_modules", ".next", ".git", "dist", "build", ".design-system"]);

/** Return installed design pack directories inside .design-system/. */
function findInstalledPacks(rootDir) {
  const baseDir = path.join(rootDir, DESIGN_DIR_NAME);
  if (!fs.existsSync(baseDir)) return [];
  return fs
    .readdirSync(baseDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

/** Collect key artifact paths present inside a single installed design pack. */
function inspectPackAssets(packDir) {
  const candidates = ["DESIGN.md", "tokens.json", "uikit/css/tokens.css", "uikit/css/uikit.css", "uikit/assets/fonts"];
  return candidates.filter((relPath) => fs.existsSync(path.join(packDir, relPath)));
}

/** Build the concise Design Architect contract reminder for AI context injection. */
function buildBriefMessage(rootDir, packs) {
  const lines = [
    "[DESIGN-ARCHITECT ACTIVE]",
    `Installed design packs in ${DESIGN_DIR_NAME}/: ${packs.join(", ")}`,
  ];

  for (const packName of packs) {
    const assets = inspectPackAssets(path.join(rootDir, DESIGN_DIR_NAME, packName));
    lines.push(`- ${packName}: ${assets.join(", ") || "DESIGN.md"}`);
  }

  lines.push(
    "Contract:",
    "1. Embody the original Design System Architect of the active DESIGN.md (100% visual craft).",
    "2. Plane A (APPLY 100%): palette/tokens, theme mode, exact fonts/weights, radii, borders, elevation, signature micro-patterns, states, visual anti-requirements.",
    "3. Plane B (DISCARD 100%): scraped reference routes, literal copy/typos, and non-target product domain.",
    "4. Wire tokens + @font-face/font loading BEFORE building components."
  );
  return lines.join("\n");
}

/** Read stdin synchronously when invoked as a UserPromptSubmit hook. */
function readStdinText() {
  try {
    if (process.stdin.isTTY) return "";
    return fs.readFileSync(0, "utf8");
  } catch (err) {
    process.stderr.write(`stdin read skipped: ${err.message}\n`);
    return "";
  }
}

/** Parse prompt text from hook JSON payload or raw text. */
function extractPromptFromStdin(rawInput) {
  if (!rawInput.trim()) return "";
  try {
    const parsed = JSON.parse(rawInput);
    return String(parsed.prompt || parsed.user_prompt || parsed.message || "");
  } catch {
    return rawInput;
  }
}

/** Recursively gather UI source files under scanRoot. */
function collectUiFiles(scanRoot, collected = []) {
  if (!fs.existsSync(scanRoot)) return collected;
  const entries = fs.readdirSync(scanRoot, { withFileTypes: true });
  for (const entry of entries) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(scanRoot, entry.name);
    if (entry.isDirectory()) {
      collectUiFiles(fullPath, collected);
    } else if (SOURCE_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      collected.push(fullPath);
    }
  }
  return collected;
}

/** Inspect DESIGN.md files to detect explicit font exclusions (Inter/Roboto). */
function detectsBannedDefaults(rootDir, packs) {
  for (const packName of packs) {
    const specPath = path.join(rootDir, DESIGN_DIR_NAME, packName, "DESIGN.md");
    if (!fs.existsSync(specPath)) continue;
    const specText = fs.readFileSync(specPath, "utf8");
    if (/do\s+\*\*?not\*\*?\s+substitute\s+inter|roboto/i.test(specText)) {
      return true;
    }
  }
  return false;
}

/** Audit UI files for common shallow-transfer mistakes and print findings. */
function runFidelityAudit(rootDir, targetArg) {
  const packs = findInstalledPacks(rootDir);
  if (packs.length === 0) {
    process.stderr.write(`No installed pack found in ${DESIGN_DIR_NAME}/.\n`);
    process.exit(1);
  }

  const scanRoot = path.resolve(rootDir, targetArg || ".");
  const uiFiles = collectUiFiles(scanRoot);
  const banDefaultFonts = detectsBannedDefaults(rootDir, packs);
  const findings = [];

  for (const filePath of uiFiles) {
    const content = fs.readFileSync(filePath, "utf8");
    const relPath = path.relative(rootDir, filePath);
    if (banDefaultFonts && /\b(Inter|Roboto)\b/.test(content)) {
      findings.push(`${relPath}: references Inter/Roboto while DESIGN.md forbids substituting them`);
    }
  }

  process.stdout.write(`Audited ${uiFiles.length} UI file(s) against [${packs.join(", ")}].\n`);
  if (findings.length === 0) {
    process.stdout.write("PASS: No forbidden font-fallback drift detected.\n");
    return;
  }

  for (const warning of findings) {
    process.stdout.write(`WARN: ${warning}\n`);
  }
  process.exitCode = 2;
}

function main() {
  const args = process.argv.slice(2);
  const rootDir = process.cwd();
  const packs = findInstalledPacks(rootDir);

  if (args.includes("--audit")) {
    const auditIndex = args.indexOf("--audit");
    const nextArg = args[auditIndex + 1];
    const targetDir = nextArg && !nextArg.startsWith("--") ? nextArg : ".";
    runFidelityAudit(rootDir, targetDir);
    return;
  }

  if (packs.length === 0) return;

  if (args.includes("--match-prompt")) {
    const promptText = extractPromptFromStdin(readStdinText());
    if (!UI_PROMPT_PATTERN.test(promptText)) return;
  }

  process.stdout.write(`${buildBriefMessage(rootDir, packs)}\n`);
}

main();
