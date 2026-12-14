#!/usr/bin/env node
/**
 * Reads one or both Wano theme files and reports WCAG 2.1 contrast ratios
 * for syntax roles and key UI text colors against their backgrounds.
 * Exits with code 1 if any main text color is below 4.5:1.
 *
 * Usage: node scripts/check-contrast.js [path/to/theme.json]
 * Without an argument, checks both themes.
 */

const fs = require("fs");
const path = require("path");

const DEFAULT_THEMES = [
  path.join(__dirname, "..", "themes", "wano-night-color-theme.json"),
  path.join(__dirname, "..", "themes", "wano-daylight-color-theme.json"),
];
const MIN_MAIN = 4.5;

function stripHash(hex) {
  return String(hex).replace(/^#/, "").toLowerCase();
}

function expandHex(hex) {
  const h = stripHash(hex);
  if (h.length === 3 || h.length === 4) {
    return h
      .slice(0, 3)
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (h.length === 6 || h.length === 8) {
    return h.slice(0, 6);
  }
  throw new Error(`Unsupported color: ${hex}`);
}

function parseRgb(hex) {
  const h = expandHex(hex);
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

function channelToLinear(c8) {
  const c = c8 / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function relativeLuminance(hex) {
  const { r, g, b } = parseRgb(hex);
  return (
    0.2126 * channelToLinear(r) +
    0.7152 * channelToLinear(g) +
    0.0722 * channelToLinear(b)
  );
}

function contrastRatio(fg, bg) {
  const L1 = relativeLuminance(fg);
  const L2 = relativeLuminance(bg);
  const lighter = Math.max(L1, L2);
  const darker = Math.min(L1, L2);
  return (lighter + 0.05) / (darker + 0.05);
}

function formatRatio(n) {
  return n.toFixed(2);
}

function pad(str, width) {
  const s = String(str);
  return s.length >= width ? s : s + " ".repeat(width - s.length);
}

function findTokenColor(tokenColors, nameIncludes) {
  const entry = tokenColors.find(
    (t) => t.name && t.name.toLowerCase().includes(nameIncludes.toLowerCase())
  );
  return entry && entry.settings ? entry.settings.foreground : null;
}

function loadTheme(themePath) {
  const raw = fs.readFileSync(themePath, "utf8");
  return JSON.parse(raw);
}

function main(themePath) {
  const theme = loadTheme(themePath);
  const colors = theme.colors || {};
  const tokenColors = theme.tokenColors || [];
  const semantic = theme.semanticTokenColors || {};

  const editorBg = colors["editor.background"];
  if (!editorBg) {
    console.error(`Missing editor.background in ${themePath}`);
    return ["editor.background"];
  }

  const syntaxRoles = [
    {
      role: "editor.foreground (main text)",
      fg: colors["editor.foreground"],
      bg: editorBg,
      main: true,
    },
    {
      role: "comments",
      fg: findTokenColor(tokenColors, "Comments") || semantic.comment,
      bg: editorBg,
      main: true,
      soft: true,
    },
    {
      role: "keywords",
      fg: findTokenColor(tokenColors, "Keywords") || semantic.keyword,
      bg: editorBg,
      main: true,
    },
    {
      role: "functions",
      fg: findTokenColor(tokenColors, "Functions") || semantic.function,
      bg: editorBg,
      main: true,
    },
    {
      role: "types/classes",
      fg: findTokenColor(tokenColors, "Types and classes") || semantic.type,
      bg: editorBg,
      main: true,
    },
    {
      role: "strings",
      fg: findTokenColor(tokenColors, "Strings") || semantic.string,
      bg: editorBg,
      main: true,
    },
    {
      role: "numbers/constants",
      fg: findTokenColor(tokenColors, "Numbers and constants") || semantic.number,
      bg: editorBg,
      main: true,
    },
    {
      role: "variables",
      fg: findTokenColor(tokenColors, "Variables") || semantic.variable,
      bg: editorBg,
      main: true,
    },
    {
      role: "properties",
      fg: findTokenColor(tokenColors, "Properties and attributes") || semantic.property,
      bg: editorBg,
      main: true,
    },
    {
      role: "operators/punctuation",
      fg: findTokenColor(tokenColors, "Operators and punctuation") || semantic.operator,
      bg: editorBg,
      main: true,
    },
    {
      role: "parameters",
      fg: findTokenColor(tokenColors, "Parameters") || semantic.parameter,
      bg: editorBg,
      main: true,
    },
    {
      role: "regex",
      fg: findTokenColor(tokenColors, "Regex") || semantic.regexp,
      bg: editorBg,
      main: true,
    },
  ];

  const uiChecks = [
    {
      role: "sideBar.foreground",
      fg: colors["sideBar.foreground"],
      bg: colors["sideBar.background"],
      main: true,
    },
    {
      role: "activityBar.foreground",
      fg: colors["activityBar.foreground"],
      bg: colors["activityBar.background"],
      main: true,
    },
    {
      role: "statusBar.foreground",
      fg: colors["statusBar.foreground"],
      bg: colors["statusBar.background"],
      main: true,
    },
    {
      role: "panelTitle.activeForeground",
      fg: colors["panelTitle.activeForeground"],
      bg: colors["panel.background"],
      main: true,
    },
    {
      role: "tab.activeForeground",
      fg: colors["tab.activeForeground"],
      bg: colors["tab.activeBackground"],
      main: true,
    },
    {
      role: "tab.inactiveForeground",
      fg: colors["tab.inactiveForeground"],
      bg: colors["tab.inactiveBackground"],
      main: false,
    },
    {
      role: "input.foreground",
      fg: colors["input.foreground"],
      bg: colors["input.background"],
      main: true,
    },
    {
      role: "list.activeSelectionForeground",
      fg: colors["list.activeSelectionForeground"],
      bg: colors["list.activeSelectionBackground"],
      main: true,
    },
    {
      role: "terminal.foreground",
      fg: colors["terminal.foreground"],
      bg: colors["terminal.background"],
      main: true,
    },
    {
      role: "breadcrumb.foreground",
      fg: colors["breadcrumb.foreground"],
      bg: colors["breadcrumb.background"] || editorBg,
      main: false,
    },
    {
      role: "editorLineNumber.activeForeground",
      fg: colors["editorLineNumber.activeForeground"],
      bg: editorBg,
      main: false,
    },
    {
      role: "editorLineNumber.foreground",
      fg: colors["editorLineNumber.foreground"],
      bg: editorBg,
      main: false,
    },
  ];

  const rows = [...syntaxRoles, ...uiChecks].filter((r) => r.fg && r.bg);

  console.log("Wano contrast report");
  console.log(`Theme: ${themePath}`);
  console.log(`Minimum for main text: ${MIN_MAIN}:1 (WCAG AA)\n`);

  const header =
    pad("Role", 40) +
    pad("FG", 10) +
    pad("BG", 10) +
    pad("Ratio", 8) +
    pad("Main?", 8) +
    "Status";
  console.log(header);
  console.log("-".repeat(header.length));

  const failures = [];

  for (const row of rows) {
    const ratio = contrastRatio(row.fg, row.bg);
    const isMain = !!row.main;
    let status = "OK";
    if (isMain && ratio < MIN_MAIN) {
      status = "FAIL";
      failures.push(row.role);
    } else if (row.soft && (ratio < 4.5 || ratio > 5.5)) {
      status = ratio < 4.5 ? "FAIL" : "NOTE";
      if (ratio < 4.5) failures.push(row.role);
    } else if (!isMain && ratio < 3.0) {
      status = "LOW";
    }

    console.log(
      pad(row.role, 40) +
        pad(expandHex(row.fg).replace(/^/, "#"), 10) +
        pad(expandHex(row.bg).replace(/^/, "#"), 10) +
        pad(formatRatio(ratio), 8) +
        pad(isMain ? "yes" : "no", 8) +
        status
    );
  }

  // Pure black / white guard
  const allHex = new Set();
  function collect(obj) {
    if (!obj || typeof obj !== "object") return;
    for (const v of Object.values(obj)) {
      if (typeof v === "string" && v.startsWith("#")) {
        allHex.add(expandHex(v));
      } else if (typeof v === "object") {
        collect(v);
      }
    }
  }
  collect(colors);
  collect(tokenColors);
  collect(semantic);

  const pure = [...allHex].filter((h) => h === "000000" || h === "ffffff");
  // Transparent blacks used as borders (#00000000) expand to 000000; allow only if original had alpha
  // Re-scan originals for opaque pure colors only
  const opaquePure = [];
  function scanOpaque(obj) {
    if (!obj || typeof obj !== "object") return;
    for (const v of Object.values(obj)) {
      if (typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v)) {
        const h = stripHash(v);
        if (h === "000000" || h === "ffffff") opaquePure.push(v);
      } else if (typeof v === "object") {
        scanOpaque(v);
      }
    }
  }
  scanOpaque(colors);
  scanOpaque(tokenColors);
  scanOpaque(semantic);

  console.log("");
  if (opaquePure.length) {
    console.log("Pure black/white (opaque) found; not allowed:");
    opaquePure.forEach((c) => console.log("  " + c));
    failures.push("pure-black-or-white");
  } else {
    console.log("No opaque pure black (#000000) or pure white (#ffffff) in theme colors.");
  }

  console.log("");
  if (failures.length) {
    console.error(`FAILED: ${failures.length} issue(s): ${failures.join(", ")}`);
  } else {
    console.log("PASSED: all main text colors meet >= 4.5:1.");
  }
  return failures;
}

const themePaths = process.argv[2]
  ? [path.resolve(process.argv[2])]
  : DEFAULT_THEMES;

let failed = false;
for (const themePath of themePaths) {
  const failures = main(themePath);
  failed = failed || failures.length > 0;
  console.log("");
}
process.exit(failed ? 1 : 0);
