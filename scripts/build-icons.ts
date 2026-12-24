// ============================================================================
//  Icon build
// ----------------------------------------------------------------------------
//  icons/ (sources) -> dist/ (what apps use) and package/src/generated/.
//  Run with `npm run icons`; `npm run build` runs it first (prebuild).
//
//    dist/manifest.json         names, labels, groups, aliases, tags, themes
//    dist/<theme>/<name>.svg    one optimised SVG per icon per theme
//    dist/<theme>/sprite.svg    every icon as <symbol id="<name>">
//    dist/xaml/<theme>.xaml     WPF ResourceDictionary (Geometry + DrawingImage)
//    dist/package/              the compiled TypeScript package
//
//  Fails on any problem in the sources, so a broken icon never ships.
// ============================================================================

import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { optimize } from "svgo";
import { parse as parseYaml } from "yaml";
import { pixelGridToBody, renderIcon, toSvgString } from "../package/src/render.ts";
import type { Drawing, GroupDef, IconEntry, Manifest, ThemeDef } from "../package/src/types.ts";

// ============================================================================
//  Paths and setup
// ============================================================================

const ROOT = join(import.meta.dirname, "..");
const SRC = join(ROOT, "icons");
const DIST = join(ROOT, "dist");
const GENERATED = join(ROOT, "package", "src", "generated");
const LUCIDE_LICENCE = "LICENSE-lucide.txt";
const LUCIDE_NOTE = "<!-- Shape from Lucide (lucide.dev), ISC licence: see LICENSE-lucide.txt -->";
const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

const problems: string[] = [];
const problem = (msg: string) => problems.push(msg);

// ============================================================================
//  Read the sources
// ============================================================================

interface SourceIcon {
	label: string;
	group: string;
	aliases?: string[];
	tags?: string[];
	lucide?: string;
	standIn?: true | string;
	fixed?: boolean;
}

interface SourceManifest {
	version: string;
	fallback: string;
	groups: GroupDef[];
	icons: Record<string, SourceIcon>;
}

const themes = parseYaml(readFileSync(join(SRC, "themes.yaml"), "utf8")) as ThemeDef[];
const source = parseYaml(readFileSync(join(SRC, "manifest.yaml"), "utf8")) as SourceManifest;
const modernTheme = themes.find((t) => t.id === "modern");
if (!modernTheme) throw new Error("themes.yaml needs a modern theme: it is every icon's base drawing");

/** Files in a theme folder, by icon name */
function themeFiles(theme: ThemeDef): Map<string, string> {
	const dir = join(SRC, theme.id);
	const ext = theme.kind === "pixel" ? ".txt" : ".svg";
	const files = new Map<string, string>();
	if (!existsSync(dir)) return files;
	for (const f of readdirSync(dir).sort()) {
		if (!f.endsWith(ext)) {
			problem(`${theme.id}/${f}: unexpected file (themes of kind ${theme.kind} use ${ext})`);
			continue;
		}
		files.set(f.slice(0, -ext.length), join(dir, f));
	}
	return files;
}

const filesByTheme = new Map(themes.map((t) => [t.id, themeFiles(t)]));

// ============================================================================
//  Check the manifest
// ============================================================================

const groupIds = new Set(source.groups.map((g) => g.id));
const aliases: Record<string, string> = {};

for (const [name, icon] of Object.entries(source.icons)) {
	if (!NAME_RE.test(name)) problem(`${name}: names are lowercase kebab-case`);
	if (!icon.label) problem(`${name}: no label`);
	if (!groupIds.has(icon.group)) problem(`${name}: unknown group "${icon.group}"`);
	for (const alias of icon.aliases ?? []) {
		if (alias in source.icons) problem(`${name}: alias "${alias}" is also an icon name`);
		else if (aliases[alias]) problem(`${name}: alias "${alias}" already belongs to ${aliases[alias]}`);
		else aliases[alias] = name;
	}

	// ---- Modern must draw it, unless it borrows another icon's shape ----
	const hasModern = filesByTheme.get("modern")!.has(name);
	if (typeof icon.standIn === "string") {
		if (hasModern) problem(`${name}: has a Modern file but also standIn: ${icon.standIn}`);
		const target = source.icons[icon.standIn];
		if (!target) problem(`${name}: standIn "${icon.standIn}" is not an icon`);
		else if (typeof target.standIn === "string") problem(`${name}: standIn "${icon.standIn}" is itself a stand-in`);
	} else if (!hasModern) {
		problem(`${name}: no icons/modern/${name}.svg (every icon needs a Modern drawing)`);
	}
}
if (!(source.fallback in source.icons)) problem(`fallback "${source.fallback}" is not an icon`);

// ---- Every file belongs to an icon ----
for (const [theme, files] of filesByTheme) {
	for (const name of files.keys()) {
		if (!(name in source.icons)) problem(`${theme}/${name}: no entry in manifest.yaml`);
	}
}

// ============================================================================
//  Read and optimise drawings
// ============================================================================

/** Line SVG source -> optimised inner markup (root attributes come from the theme) */
function readLineSvg(file: string, label: string): { body: string; root: Record<string, string>; lucide: boolean } {
	const raw = readFileSync(file, "utf8");
	const lucide = raw.includes("Lucide");
	const { data } = optimize(raw, {
		multipass: true,
		floatPrecision: 3,
		plugins: [
			{
				name: "preset-default",
				params: {
					overrides: {
						convertShapeToPath: { convertArcs: true },
						// ---- Keep the root's paint, so children's overrides stay meaningful ----
						removeUnknownsAndDefaults: { keepRoleAttr: true },
					},
				},
			},
			"removeDimensions",
		],
	});
	const m = /^<svg([^>]*)>([\s\S]*)<\/svg>$/.exec(data.trim());
	if (!m) {
		problem(`${label}: not a single <svg> element`);
		return { body: "", root: {}, lucide };
	}
	const root: Record<string, string> = {};
	for (const a of m[1].matchAll(/([\w:-]+)="([^"]*)"/g)) root[a[1]] = a[2];
	delete root.xmlns;
	return { body: m[2], root, lucide };
}

/** Pixel grid source -> inner markup */
function readPixelGrid(file: string, label: string, theme: ThemeDef): string {
	const tones = theme.tones ?? { "#": 1 };
	const cell = theme.cell ?? 1;
	const size = theme.grid / cell;
	const rows = readFileSync(file, "utf8").split(/\r?\n/).filter((r) => r.length > 0);
	if (rows.length !== size) problem(`${label}: ${rows.length} rows (needs ${size})`);
	rows.forEach((row, i) => {
		if (row.length !== size) problem(`${label}: row ${i + 1} is ${row.length} wide (needs ${size})`);
		const bad = [...row].filter((c) => c !== "." && !(c in tones));
		if (bad.length) problem(`${label}: row ${i + 1} has unknown characters "${bad.join("")}"`);
	});
	return pixelGridToBody(rows, tones, cell);
}

// ---- Theme -> name -> drawing, plus which drawings derive from Lucide ----
const drawings: Record<string, Record<string, Drawing>> = {};
const fromLucide = new Set<string>();
/** Other themes' own drawings traced from a Lucide shape ("<theme>/<name>") */
const drawnFromLucide = new Set<string>();

for (const theme of themes) {
	drawings[theme.id] = {};
	for (const [name, file] of filesByTheme.get(theme.id)!) {
		const label = `${theme.id}/${name}`;
		const icon = source.icons[name];
		if (!icon) continue;
		if (theme.kind === "pixel") {
			drawings[theme.id][name] = { body: readPixelGrid(file, label, theme) };
			continue;
		}
		const svg = readLineSvg(file, label);
		if (icon.fixed) {
			drawings[theme.id][name] = { body: svg.body, root: svg.root };
		} else {
			if (svg.root.viewBox !== "0 0 24 24") problem(`${label}: viewBox must be 0 0 24 24`);
			drawings[theme.id][name] = { body: svg.body };
		}
		// ---- Lucide copies are marked in the file and the manifest, both or neither ----
		if (theme.id === "modern") {
			if (svg.lucide && !icon.lucide) problem(`${label}: file says Lucide but manifest has no lucide: field`);
			if (!svg.lucide && icon.lucide) problem(`${label}: manifest says lucide: ${icon.lucide} but the file has no Lucide note`);
			if (svg.lucide) fromLucide.add(name);
		} else if (svg.lucide) {
			drawnFromLucide.add(label);
		}
	}
}

// ---- Stand-ins borrow another icon's Modern drawing ----
for (const [name, icon] of Object.entries(source.icons)) {
	if (typeof icon.standIn === "string" && drawings.modern[icon.standIn]) {
		drawings.modern[name] = drawings.modern[icon.standIn];
		if (fromLucide.has(icon.standIn)) fromLucide.add(name);
	}
}

// ============================================================================
//  Stop on problems
// ============================================================================

if (problems.length) {
	console.error(`Icon build failed, ${problems.length} problem(s):`);
	for (const p of problems) console.error(`  - ${p}`);
	process.exit(1);
}

// ============================================================================
//  Manifest
// ============================================================================

const icons: Record<string, IconEntry> = {};
for (const name of Object.keys(source.icons).sort()) {
	const s = source.icons[name];
	const entry: IconEntry = {
		label: s.label,
		group: s.group,
		aliases: s.aliases ?? [],
		tags: s.tags ?? [],
		source: fromLucide.has(name) ? "lucide" : "own",
		themes: Object.fromEntries(themes.map((t) => [t.id, Boolean(drawings[t.id][name])])),
	};
	if (s.lucide) entry.lucide = s.lucide;
	if (s.standIn !== undefined) entry.standIn = s.standIn;
	if (s.fixed) entry.fixed = true;
	icons[name] = entry;
}

const manifest: Manifest = {
	version: source.version,
	fallback: source.fallback,
	themes,
	groups: source.groups,
	icons,
	aliases: Object.fromEntries(Object.entries(aliases).sort()),
};

// ============================================================================
//  dist/: SVGs and sprites
// ============================================================================

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });
writeFileSync(join(DIST, "manifest.json"), JSON.stringify(manifest, null, "\t") + "\n");
copyFileSync(join(SRC, LUCIDE_LICENCE), join(DIST, LUCIDE_LICENCE));

/** Drawing used for an icon in a theme: its own, else Modern's (the fallback) */
function drawingFor(themeId: string, name: string): { drawing: Drawing; drawn: boolean } {
	const own = drawings[themeId][name];
	return own ? { drawing: own, drawn: true } : { drawing: drawings.modern[name], drawn: false };
}

for (const theme of themes) {
	const dir = join(DIST, theme.id);
	mkdirSync(dir, { recursive: true });
	const symbols: string[] = [];
	for (const name of Object.keys(icons)) {
		const { drawing, drawn } = drawingFor(theme.id, name);
		const rendered = renderIcon(drawing, theme, drawn || Boolean(icons[name].fixed));
		// ---- Shapes from Lucide (Modern itself, another theme falling back to it, or traced from it) ----
		const lucide =
			drawnFromLucide.has(`${theme.id}/${name}`) ||
			(fromLucide.has(name) && (theme.id === "modern" || !drawings[theme.id][name]));
		writeFileSync(join(dir, `${name}.svg`), (lucide ? LUCIDE_NOTE : "") + toSvgString(rendered) + "\n");
		const attrs = Object.entries(rendered.attrs)
			.map(([k, v]) => `${k}="${v}"`)
			.join(" ");
		symbols.push(`<symbol id="${name}" ${attrs}>${rendered.body}</symbol>`);
	}
	const note = "<!-- @lanceunrau/foundry. Some shapes are from Lucide (lucide.dev), ISC licence: see LICENSE-lucide.txt -->";
	writeFileSync(
		join(dir, "sprite.svg"),
		`${note}\n<svg xmlns="http://www.w3.org/2000/svg" style="display:none">\n${symbols.join("\n")}\n</svg>\n`,
	);
}

// ============================================================================
//  dist/xaml: WPF resources
// ----------------------------------------------------------------------------
//  icon.<name>         Geometry of the stroked parts, for <Path Data=...>
//  icon.<name>.image   DrawingImage, painted with the IconBrush resource
//  icon.stroke         The theme's stroke width
// ============================================================================

/** SVG path data -> XAML path markup: one space between every token */
function toXamlPathData(d: string): string {
	const out: string[] = [];
	const re = /([MmLlHhVvCcSsQqTtAaZz])|(-?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?)/g;
	let cmd = "";
	let argIndex = 0;
	let i = 0;
	while (i < d.length) {
		const ch = d[i];
		if (/[\s,]/.test(ch)) {
			i++;
			continue;
		}
		// ---- Arc flags are single characters that may run together ("012") ----
		if ((cmd === "a" || cmd === "A") && (argIndex % 7 === 3 || argIndex % 7 === 4) && (ch === "0" || ch === "1")) {
			out.push(ch);
			argIndex++;
			i++;
			continue;
		}
		re.lastIndex = i;
		const m = re.exec(d);
		if (!m || m.index !== i) throw new Error(`Bad path data near "${d.slice(i, i + 12)}"`);
		if (m[1]) {
			cmd = m[1];
			argIndex = 0;
		} else {
			argIndex++;
		}
		out.push(m[0]);
		i += m[0].length;
	}
	return out.join(" ");
}

interface Part {
	d: string;
	filled: boolean;
	stroked: boolean;
	opacity?: number;
}

/** Inner markup -> path parts; anything not a plain path is reported */
function toParts(body: string, label: string, warn: string[]): Part[] {
	const parts: Part[] = [];
	for (const m of body.matchAll(/<(\w+)([^>]*?)\/?>/g)) {
		const [, tag, rawAttrs] = m;
		const a: Record<string, string> = {};
		for (const x of rawAttrs.matchAll(/([\w:-]+)="([^"]*)"/g)) a[x[1]] = x[2];
		if (tag === "path") {
			parts.push({
				d: toXamlPathData(a.d ?? ""),
				filled: a.fill !== undefined && a.fill !== "none",
				stroked: a.stroke !== "none",
				opacity: a["fill-opacity"] ? Number(a["fill-opacity"]) : undefined,
			});
		} else if (tag === "rect") {
			// ---- Rounded rectangles survive SVGO: draw them as arcs ----
			const x = +a.x || 0, y = +a.y || 0, w = +a.width, h = +a.height;
			const rx = Math.min(+(a.rx ?? a.ry ?? 0), w / 2), ry = Math.min(+(a.ry ?? a.rx ?? 0), h / 2);
			const d = rx || ry
				? `M ${x + rx} ${y} H ${x + w - rx} A ${rx} ${ry} 0 0 1 ${x + w} ${y + ry} V ${y + h - ry} A ${rx} ${ry} 0 0 1 ${x + w - rx} ${y + h} H ${x + rx} A ${rx} ${ry} 0 0 1 ${x} ${y + h - ry} V ${y + ry} A ${rx} ${ry} 0 0 1 ${x + rx} ${y} Z`
				: `M ${x} ${y} H ${x + w} V ${y + h} H ${x} Z`;
			parts.push({ d, filled: a.fill !== undefined && a.fill !== "none", stroked: a.stroke !== "none" });
		} else {
			warn.push(`${label}: <${tag}> is not drawn in XAML`);
		}
	}
	return parts;
}

const xmlEscape = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

mkdirSync(join(DIST, "xaml"), { recursive: true });
const xamlWarnings: string[] = [];
for (const theme of themes) {
	const lines: string[] = [
		"<!-- @lanceunrau/foundry, theme " + theme.name + ". Some shapes are from Lucide (lucide.dev), ISC licence: see LICENSE-lucide.txt -->",
		"<!-- Define a Brush resource named IconBrush (e.g. your text colour) before merging this dictionary. -->",
		'<ResourceDictionary xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"',
		'                    xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"',
		'                    xmlns:sys="clr-namespace:System;assembly=mscorlib">',
		`  <sys:Double x:Key="icon.stroke">${theme.stroke ?? theme.fallback?.stroke ?? 1.75}</sys:Double>`,
	];
	for (const name of Object.keys(icons)) {
		if (icons[name].fixed) continue;
		const { drawing, drawn } = drawingFor(theme.id, name);
		const label = `${theme.id}/${name}`;
		const parts = toParts(drawing.body, label, xamlWarnings);
		const pixel = theme.kind === "pixel" && drawn;
		const solid = theme.kind === "fill" && drawn;
		const fb = drawn ? undefined : theme.fallback;
		const stroke = fb?.stroke ?? theme.stroke ?? 1.75;
		const cap = { round: "Round", square: "Square", butt: "Flat" }[fb?.linecap ?? theme.linecap ?? "round"];
		const join = { round: "Round", miter: "Miter", bevel: "Bevel" }[fb?.linejoin ?? theme.linejoin ?? "round"];
		const size = theme.grid;

		// ---- Geometry: the stroked parts (line themes) or every part (pixel) ----
		// ---- Solid shapes need the nonzero rule (F1) so their cut-outs show ----
		const geo = parts.filter((p) => pixel || solid || p.stroked).map((p) => p.d).join(" ");
		if (geo) lines.push(`  <Geometry x:Key="icon.${name}">${solid ? "F1 " : ""}${xmlEscape(geo)}</Geometry>`);

		// ---- DrawingImage: each part painted with IconBrush ----
		lines.push(`  <DrawingImage x:Key="icon.${name}.image"><DrawingImage.Drawing><DrawingGroup>`);
		lines.push(`    <GeometryDrawing Brush="Transparent" Geometry="M 0 0 H ${size} V ${size} H 0 Z"/>`);
		for (const p of parts) {
			const data = xmlEscape(p.d);
			if (solid) {
				lines.push(`    <GeometryDrawing Brush="{DynamicResource IconBrush}" Geometry="F1 ${data}"/>`);
			} else if (pixel) {
				const op = p.opacity !== undefined ? ` Opacity="${p.opacity}"` : "";
				lines.push(`    <DrawingGroup${op}><GeometryDrawing Brush="{DynamicResource IconBrush}" Geometry="${data}"/></DrawingGroup>`);
			} else if (p.filled && !p.stroked) {
				lines.push(`    <GeometryDrawing Brush="{DynamicResource IconBrush}" Geometry="${data}"/>`);
			} else {
				const brush = p.filled ? ' Brush="{DynamicResource IconBrush}"' : "";
				lines.push(
					`    <GeometryDrawing${brush} Geometry="${data}"><GeometryDrawing.Pen><Pen Brush="{DynamicResource IconBrush}" Thickness="${stroke}" StartLineCap="${cap}" EndLineCap="${cap}" LineJoin="${join}"/></GeometryDrawing.Pen></GeometryDrawing>`,
				);
			}
		}
		lines.push("  </DrawingGroup></DrawingImage.Drawing></DrawingImage>");
	}
	lines.push("</ResourceDictionary>");
	writeFileSync(join(DIST, "xaml", `${theme.id}.xaml`), lines.join("\n") + "\n");
}

// ============================================================================
//  package/src/generated/data.ts: everything the package needs at runtime
// ============================================================================

mkdirSync(GENERATED, { recursive: true });
const union = (names: string[]) => (names.length ? names.map((n) => JSON.stringify(n)).join(" | ") : "never");
const data = [
	"// Generated by scripts/build-icons.ts from icons/. Do not edit.",
	'import type { Drawing, Manifest } from "../types.ts";',
	"",
	`export type IconName = ${union(Object.keys(icons))};`,
	`export type IconAlias = ${union(Object.keys(manifest.aliases))};`,
	`export type ThemeId = ${union(themes.map((t) => t.id))};`,
	"",
	`export const manifest: Manifest = ${JSON.stringify(manifest)};`,
	"",
	`export const drawings: Record<string, Record<string, Drawing>> = ${JSON.stringify(drawings)};`,
	"",
].join("\n");
writeFileSync(join(GENERATED, "data.ts"), data);

// ============================================================================
//  dist/package: compile the TypeScript package
// ============================================================================

execFileSync(process.execPath, [join(ROOT, "node_modules", "typescript", "bin", "tsc"), "-p", join(ROOT, "tsconfig.package.json")], {
	stdio: "inherit",
});

// ============================================================================
//  Report
// ============================================================================

const counts = themes.map((t) => `${t.name} ${Object.keys(drawings[t.id]).length}`).join(", ");
console.log(`Built ${Object.keys(icons).length} icons, ${Object.keys(aliases).length} aliases. Drawn: ${counts}.`);
console.log(`Modern from Lucide: ${fromLucide.size}. Stand-ins: ${Object.values(icons).filter((i) => i.standIn).length}.`);
for (const w of xamlWarnings) console.warn(`  XAML: ${w}`);
