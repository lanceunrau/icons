// ============================================================================
//  Library access for the viewer
// ----------------------------------------------------------------------------
//  The viewer uses the package source directly, so it always shows exactly
//  what apps get.
// ============================================================================

import { iconNames, manifest, normaliseTheme, resolveIcon, themes, type IconEntry, type ThemeId } from "@/package/src/index.ts";

export { iconNames, manifest, resolveIcon, themes };
export type { IconEntry, ThemeId };

// ============================================================================
//  View settings kept in the URL: ?theme=pixel&size=32&color=%23ff0000
// ============================================================================

export interface ViewSettings {
	theme: ThemeId;
	size: number;
	color: string;
	/** Show each tile's name under its icon */
	labels: boolean;
}

export const DEFAULT_VIEW: ViewSettings = { theme: "modern", size: 32, color: "", labels: true };
export const SIZE_MIN = 12;
export const SIZE_MAX = 96;

type Params = { get(name: string): string | null };

export function readView(params: Params): ViewSettings {
	const size = Number(params.get("size"));
	const color = params.get("color") ?? "";
	return {
		theme: normaliseTheme(params.get("theme")) ?? DEFAULT_VIEW.theme,
		size: Number.isFinite(size) && size >= SIZE_MIN && size <= SIZE_MAX ? Math.round(size) : DEFAULT_VIEW.size,
		color: /^#[0-9a-f]{6}$/i.test(color) ? color : "",
		labels: params.get("labels") !== "off",
	};
}

/** Query string for view settings, leaving out defaults */
export function viewQuery(view: ViewSettings, extra: Record<string, string> = {}): string {
	const q = new URLSearchParams();
	if (view.theme !== DEFAULT_VIEW.theme) q.set("theme", view.theme);
	if (view.size !== DEFAULT_VIEW.size) q.set("size", String(view.size));
	if (view.color) q.set("color", view.color);
	if (!view.labels) q.set("labels", "off");
	for (const [k, v] of Object.entries(extra)) if (v) q.set(k, v);
	const s = q.toString();
	return s ? `?${s}` : "";
}

// ============================================================================
//  Marks: what a tile shows besides the icon
// ============================================================================

export interface Marks {
	/** The theme hasn't drawn it; it shows the Modern fallback */
	notDrawn: boolean;
	/** The Modern drawing is a copy of a Lucide icon */
	lucide: boolean;
	/** The Modern drawing is a placeholder for a different thing */
	standIn: boolean;
}

export function marksFor(entry: IconEntry, theme: ThemeId): Marks {
	const usesModern = theme === "modern" || !entry.themes[theme];
	return {
		notDrawn: !entry.fixed && !entry.themes[theme],
		lucide: usesModern && entry.source === "lucide",
		standIn: usesModern && entry.standIn !== undefined,
	};
}

export function groupLabel(id: string): string {
	return manifest.groups.find((g) => g.id === id)?.label ?? id;
}
