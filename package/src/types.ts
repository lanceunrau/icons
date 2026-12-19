// ============================================================================
//  Types shared by the build script, the package and the viewer
// ============================================================================

// ----------------------------------------------------------------------------
//  Themes
// ----------------------------------------------------------------------------

/** line: stroked SVG; fill: solid SVG shapes; pixel: text grids */
export type ThemeKind = "line" | "fill" | "pixel";

/** How a theme draws an icon it has no file for: the Modern shape, restroked */
export interface ThemeFallback {
	stroke: number;
	linecap?: "round" | "square" | "butt";
	linejoin?: "round" | "miter" | "bevel";
	shapeRendering?: "crispEdges" | "geometricPrecision" | "auto";
}

export interface ThemeDef {
	id: string;
	name: string;
	subtitle: string;
	/** Other ids accepted for this theme (Quire stored Modern as "smooth") */
	aliases?: string[];
	kind: ThemeKind;
	/** Drawing grid in SVG units (24) */
	grid: number;
	/** Pixel theme: units per grid character (2: a 12x12 text grid drawn at 24) */
	cell?: number;
	/** Line themes: stroke width of their own drawings */
	stroke?: number;
	linecap?: "round" | "square" | "butt";
	linejoin?: "round" | "miter" | "bevel";
	/** Pixel theme: opacity of each tone character */
	tones?: Record<string, number>;
	/** Missing from Modern only: Modern draws every icon */
	fallback?: ThemeFallback;
}

// ----------------------------------------------------------------------------
//  Icons
// ----------------------------------------------------------------------------

export interface GroupDef {
	id: string;
	label: string;
}

export interface IconEntry {
	label: string;
	group: string;
	aliases: string[];
	tags: string[];
	/** "lucide" when the Modern drawing is a copy of a Lucide icon (ISC) */
	source: "own" | "lucide";
	/** The Lucide icon the Modern drawing was copied from */
	lucide?: string;
	/** true: Modern is a placeholder; a name: Modern draws that icon's shape */
	standIn?: true | string;
	/** Brand mark: every theme draws it unchanged */
	fixed?: boolean;
	/** Which themes have their own drawing (the rest use the fallback) */
	themes: Record<string, boolean>;
}

export interface Manifest {
	version: string;
	/** Drawn for any name the library doesn't know */
	fallback: string;
	themes: ThemeDef[];
	groups: GroupDef[];
	icons: Record<string, IconEntry>;
	/** alias -> canonical name */
	aliases: Record<string, string>;
}

// ----------------------------------------------------------------------------
//  Drawings, as stored in the generated data
// ----------------------------------------------------------------------------

/** A drawing: the inner markup of its <svg>, plus root attributes for fixed marks */
export interface Drawing {
	body: string;
	/** Only for fixed marks, which keep their own viewBox and attributes */
	root?: Record<string, string>;
}
