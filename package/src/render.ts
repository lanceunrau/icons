// ============================================================================
//  Rendering: drawing + theme -> SVG attributes and markup
// ----------------------------------------------------------------------------
//  Used by the build (dist/ SVGs and sprites), the package API and the React
//  component, so every consumer gets byte-identical icons.
// ============================================================================

import type { Drawing, ThemeDef } from "./types.ts";

export interface RenderedIcon {
	/** Root <svg> attributes, SVG spelling (stroke-width, not strokeWidth) */
	attrs: Record<string, string>;
	/** Inner markup */
	body: string;
}

// ----------------------------------------------------------------------------
//  Root attributes
// ----------------------------------------------------------------------------

/** Attributes for a theme's own drawing (drawn) or its fallback (not drawn) */
export function rootAttrs(theme: ThemeDef, drawn: boolean): Record<string, string> {
	// ---- Pixel art: a filled grid, square pixels ----
	if (theme.kind === "pixel" && drawn) {
		return {
			viewBox: `0 0 ${theme.grid} ${theme.grid}`,
			fill: "currentColor",
			"shape-rendering": "crispEdges",
		};
	}

	// ---- Solid shapes: cut-outs are holes wound the other way (nonzero) ----
	if (theme.kind === "fill" && drawn) {
		return { viewBox: `0 0 ${theme.grid} ${theme.grid}`, fill: "currentColor" };
	}

	// ---- Line art: the theme's own stroke, or its fallback rule ----
	const fb = drawn ? undefined : theme.fallback;
	const attrs: Record<string, string> = {
		viewBox: "0 0 24 24",
		fill: "none",
		stroke: "currentColor",
		"stroke-width": String(fb?.stroke ?? theme.stroke ?? 1.75),
		"stroke-linecap": fb?.linecap ?? theme.linecap ?? "round",
		"stroke-linejoin": fb?.linejoin ?? theme.linejoin ?? "round",
	};
	if (fb?.shapeRendering) attrs["shape-rendering"] = fb.shapeRendering;
	return attrs;
}

// ----------------------------------------------------------------------------
//  Whole icon
// ----------------------------------------------------------------------------

export function renderIcon(drawing: Drawing, theme: ThemeDef, drawn: boolean): RenderedIcon {
	if (drawing.root) return { attrs: { ...drawing.root }, body: drawing.body };
	return { attrs: rootAttrs(theme, drawn), body: drawing.body };
}

/** Escape a value for an XML attribute */
function attr(value: string): string {
	return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

/** A standalone SVG document; size sets width and height */
export function toSvgString(icon: RenderedIcon, size?: number): string {
	const attrs: Record<string, string> = { xmlns: "http://www.w3.org/2000/svg" };
	if (size !== undefined) {
		attrs.width = String(size);
		attrs.height = String(size);
	}
	Object.assign(attrs, icon.attrs);
	const list = Object.entries(attrs)
		.map(([k, v]) => `${k}="${attr(v)}"`)
		.join(" ");
	return `<svg ${list}>${icon.body}</svg>`;
}

// ----------------------------------------------------------------------------
//  Pixel grids -> SVG markup
// ----------------------------------------------------------------------------

/** One path per tone; each row's runs of a tone become rectangles of cell x cell units */
export function pixelGridToBody(grid: string[], tones: Record<string, number>, cell = 1): string {
	const runs: Record<string, string[]> = {};
	grid.forEach((row, y) => {
		let start = -1;
		let tone = "";
		for (let x = 0; x <= row.length; x++) {
			const ch = x < row.length ? row[x] : ".";
			const t = ch in tones ? ch : "";
			if (t === tone) continue;
			if (tone) (runs[tone] ??= []).push(`M${start * cell} ${y * cell}h${(x - start) * cell}v${cell}h-${(x - start) * cell}z`);
			start = x;
			tone = t;
		}
	});
	// ---- Darkest tone first, so the outline sits under nothing ----
	return Object.keys(tones)
		.sort((a, b) => tones[b] - tones[a])
		.filter((t) => runs[t])
		.map((t) => (tones[t] === 1 ? `<path d="${runs[t].join("")}"/>` : `<path fill-opacity="${tones[t]}" d="${runs[t].join("")}"/>`))
		.join("");
}
