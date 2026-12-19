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
	/** Split the grid into one section per group */
	groups: boolean;
}

export const DEFAULT_VIEW: ViewSettings = { theme: "modern", size: 32, color: "", labels: true, groups: true };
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
		groups: params.get("groups") !== "off",
	};
}

/** Query string for view settings, leaving out defaults */
export function viewQuery(view: ViewSettings, extra: Record<string, string> = {}): string {
	const q = new URLSearchParams();
	if (view.theme !== DEFAULT_VIEW.theme) q.set("theme", view.theme);
	if (view.size !== DEFAULT_VIEW.size) q.set("size", String(view.size));
	if (view.color) q.set("color", view.color);
	if (!view.labels) q.set("labels", "off");
	if (!view.groups) q.set("groups", "off");
	for (const [k, v] of Object.entries(extra)) if (v) q.set(k, v);
	const s = q.toString();
	return s ? `?${s}` : "";
}

// ============================================================================
//  Fallbacks: a theme that hasn't drawn an icon shows the Modern shape
// ============================================================================

/** True when the theme shows the Modern shape in place of its own drawing */
export function isFallback(entry: IconEntry, theme: ThemeId): boolean {
	return !entry.fixed && !entry.themes[theme];
}

/** Tooltip for a faded fallback */
export function fallbackNote(label: string, theme: ThemeId): string {
	const name = themes.find((t) => t.id === theme)?.name ?? theme;
	return `${label}: not drawn in ${name} yet, so this is the Modern shape`;
}

export function groupLabel(id: string): string {
	return manifest.groups.find((g) => g.id === id)?.label ?? id;
}
