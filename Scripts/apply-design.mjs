#!/usr/bin/env node
/**
 * Apply Design Pack CLI
 *
 * Installs a chosen Design.md pack into a target project's `.design-system/<pack>/`
 * directory and optionally wires AI Rules & Hooks (`AGENTS.md`, `CLAUDE.md`,
 * `.cursor/rules/`, `.claude/settings.json`).
 *
 * Usage:
 *   node Scripts/apply-design.mjs --list
 *   node Scripts/apply-design.mjs --design xenonhub.pro --target ../my-app --ide all
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(SCRIPT_DIR, "..");
const CATALOG_ROOT = path.join(REPO_ROOT, "Design.md");
const TEMPLATES_DIR = path.join(SCRIPT_DIR, "templates");

const RULE_START_MARKER = "<!-- DESIGN-ARCHITECT:START -->";
const RULE_END_MARKER = "<!-- DESIGN-ARCHITECT:END -->";

/** Parse CLI key-value flags into a simple object. */
function parseCliArgs(argv) {
  const parsed = { list: false, ide: "agents", includeScreenshots: false };
  for (let idx = 0; idx < argv.length; idx += 1) {
    const token = argv[idx];
    if (token === "--list") parsed.list = true;
    else if (token === "--include-shots") parsed.includeScreenshots = true;
    else if (token === "--design") parsed.design = argv[++idx];
    else if (token === "--target") parsed.target = argv[++idx];
    else if (token === "--ide") parsed.ide = argv[++idx] || "agents";
    else if (token === "--help" || token === "-h") parsed.help = true;
  }
  return parsed;
}

/** Return available design pack names under Design.md/. */
function listDesignPacks() {
  if (!fs.existsSync(CATALOG_ROOT)) return [];
  return fs
    .readdirSync(CATALOG_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(CATALOG_ROOT, entry.name, "DESIGN.md")))
    .map((entry) => entry.name)
    .sort();
}

/** Print catalog summary table to stdout. */
function printCatalog() {
  const packs = listDesignPacks();
  if (packs.length === 0) {
    process.stdout.write("No design packs found under Design.md/.\n");
    return;
  }
  process.stdout.write("Available Design Packs:\n");
  for (const packName of packs) {
    const packDir = path.join(CATALOG_ROOT, packName);
    const hasTokens = fs.existsSync(path.join(packDir, "tokens.json"));
    const hasUikit = fs.existsSync(path.join(packDir, "uikit"));
    const hasResp = fs.existsSync(path.join(packDir, "responsive"));
    process.stdout.write(
      `  - ${packName}  [DESIGN.md${hasTokens ? ", tokens.json" : ""}${hasUikit ? ", uikit/" : ""}${hasResp ? ", responsive/" : ""}]\n`
    );
  }
}

/** Print CLI usage help. */
function printUsage() {
  process.stdout.write(
    [
      "Usage:",
      "  node Scripts/apply-design.mjs --list",
      "  node Scripts/apply-design.mjs --design <pack> --target <project-dir> [--ide agents|claude|cursor|all] [--include-shots]",
      "",
      "Options:",
      "  --list            List all Design.md packs in this repository",
      "  --design <pack>   Folder name inside Design.md/ (e.g. xenonhub.pro, reaperx.pro, unwor1d)",
      "  --target <dir>    Target project directory",
      "  --ide <mode>      Rule/hook target: agents (default), claude, cursor, all, none",
      "  --include-shots   Also copy pages/ and responsive/ screenshots into .design-system/",
    ].join("\n") + "\n"
  );
}

/** Copy a directory recursively. */
function copyDirectoryRecursive(srcDir, destDir) {
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) copyDirectoryRecursive(srcPath, destPath);
    else fs.copyFileSync(srcPath, destPath);
  }
}

/** Copy selected design pack assets into <target>/.design-system/<pack>/. */
function installDesignAssets(packName, targetRoot, includeScreenshots) {
  const srcPackDir = path.join(CATALOG_ROOT, packName);
  const destPackDir = path.join(targetRoot, ".design-system", packName);
  fs.mkdirSync(destPackDir, { recursive: true });

  fs.copyFileSync(path.join(srcPackDir, "DESIGN.md"), path.join(destPackDir, "DESIGN.md"));
  if (fs.existsSync(path.join(srcPackDir, "tokens.json"))) {
    fs.copyFileSync(path.join(srcPackDir, "tokens.json"), path.join(destPackDir, "tokens.json"));
  }
  if (fs.existsSync(path.join(srcPackDir, "uikit"))) {
    copyDirectoryRecursive(path.join(srcPackDir, "uikit"), path.join(destPackDir, "uikit"));
  }
  if (includeScreenshots) {
    for (const extraDir of ["pages", "responsive"]) {
      if (fs.existsSync(path.join(srcPackDir, extraDir))) {
        copyDirectoryRecursive(path.join(srcPackDir, extraDir), path.join(destPackDir, extraDir));
      }
    }
  }
  return destPackDir;
}

/** Render the rule template bound to the chosen pack. */
function buildBoundRuleContent(packName) {
  const templatePath = path.join(TEMPLATES_DIR, "DESIGN_ARCHITECT_RULE.md");
  const templateText = fs.readFileSync(templatePath, "utf8");
  return templateText.replaceAll("<DESIGN_PACK_DIR>", `.design-system/${packName}`);
}

/** Insert or replace the marked Design Architect block inside a markdown file. */
function upsertMarkedRule(filePath, ruleBody) {
  const block = `${RULE_START_MARKER}\n${ruleBody.trim()}\n${RULE_END_MARKER}\n`;
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, block, "utf8");
    return;
  }
  const existing = fs.readFileSync(filePath, "utf8");
  const markerRegex = new RegExp(`${RULE_START_MARKER}[\\s\\S]*?${RULE_END_MARKER}\\n?`, "m");
  const updated = markerRegex.test(existing)
    ? existing.replace(markerRegex, block)
    : `${existing.trimEnd()}\n\n${block}`;
  fs.writeFileSync(filePath, updated, "utf8");
}

/** Merge SessionStart and UserPromptSubmit hooks into .claude/settings.json safely. */
function installClaudeHook(targetRoot) {
  const hookDir = path.join(targetRoot, ".claude", "hooks");
  fs.mkdirSync(hookDir, { recursive: true });
  fs.copyFileSync(path.join(SCRIPT_DIR, "design-architect-hook.mjs"), path.join(hookDir, "design-architect-hook.mjs"));

  const settingsPath = path.join(targetRoot, ".claude", "settings.json");
  const snippet = JSON.parse(fs.readFileSync(path.join(TEMPLATES_DIR, "hook-claude-settings.json"), "utf8"));
  let currentSettings = {};
  if (fs.existsSync(settingsPath)) {
    currentSettings = JSON.parse(fs.readFileSync(settingsPath, "utf8"));
  }
  currentSettings.hooks = currentSettings.hooks || {};

  for (const eventName of ["SessionStart", "UserPromptSubmit"]) {
    const existingList = Array.isArray(currentSettings.hooks[eventName]) ? currentSettings.hooks[eventName] : [];
    const alreadyWired = existingList.some((entry) => JSON.stringify(entry).includes("design-architect-hook.mjs"));
    if (!alreadyWired) {
      currentSettings.hooks[eventName] = [...existingList, ...snippet.hooks[eventName]];
    }
  }
  fs.writeFileSync(settingsPath, `${JSON.stringify(currentSettings, null, 2)}\n`, "utf8");
}

/** Install Cursor .mdc rule file. */
function installCursorRule(targetRoot, ruleBody) {
  const cursorDir = path.join(targetRoot, ".cursor", "rules");
  fs.mkdirSync(cursorDir, { recursive: true });
  const frontmatter = [
    "---",
    "description: Apply Design.md Visual DNA as the original Design System Architect (100% craft, 0% page cloning)",
    "alwaysApply: true",
    "---",
    "",
  ].join("\n");
  fs.writeFileSync(path.join(cursorDir, "design-architect.mdc"), `${frontmatter}${ruleBody}`, "utf8");
}

function main() {
  const options = parseCliArgs(process.argv.slice(2));
  if (options.help) {
    printUsage();
    return;
  }
  if (options.list) {
    printCatalog();
    return;
  }
  if (!options.design || !options.target) {
    printUsage();
    process.exit(1);
  }

  const available = listDesignPacks();
  if (!available.includes(options.design)) {
    process.stderr.write(`Unknown design pack "${options.design}". Available: ${available.join(", ")}\n`);
    process.exit(1);
  }

  const targetRoot = path.resolve(options.target);
  const destPackDir = installDesignAssets(options.design, targetRoot, options.includeScreenshots);
  const ruleBody = buildBoundRuleContent(options.design);
  fs.writeFileSync(path.join(targetRoot, ".design-system", "DESIGN_ARCHITECT_RULE.md"), ruleBody, "utf8");

  const ideMode = options.ide.toLowerCase();
  const appliedTargets = [`.design-system/${options.design}/`, ".design-system/DESIGN_ARCHITECT_RULE.md"];

  if (ideMode === "agents" || ideMode === "all") {
    upsertMarkedRule(path.join(targetRoot, "AGENTS.md"), ruleBody);
    appliedTargets.push("AGENTS.md");
  }
  if (ideMode === "claude" || ideMode === "all") {
    upsertMarkedRule(path.join(targetRoot, "CLAUDE.md"), ruleBody);
    installClaudeHook(targetRoot);
    appliedTargets.push("CLAUDE.md", ".claude/hooks/design-architect-hook.mjs", ".claude/settings.json");
  }
  if (ideMode === "cursor" || ideMode === "all") {
    installCursorRule(targetRoot, ruleBody);
    appliedTargets.push(".cursor/rules/design-architect.mdc");
  }

  process.stdout.write(`Installed "${options.design}" into ${destPackDir}\n`);
  process.stdout.write(`Wired files: ${appliedTargets.join(", ")}\n`);
}

main();
