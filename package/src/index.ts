// ============================================================================
//  @lanceunrau/foundry
// ----------------------------------------------------------------------------
//  One set of icon names, drawn by several themes. An app picks a theme and
//  every icon follows it. No dependencies and no framework: this returns SVG
//  markup. The React component lives in "@lanceunrau/foundry/react".
//
//    resolveIcon("sword", "pixel").svg      -> "<svg ...>...</svg>"
//    resolveIcon("pixel:sword").drawn       -> true (pinned to Pixel)
//    resolveIcon("feather").name            -> "quill" (alias)
// ============================================================================

import { drawings, manifest } from "./generated/data.ts";
import type { IconAlias, IconName, ThemeId } from "./generated/data.ts";
import { renderIcon, toSvgString, type RenderedIcon } from "./render.ts";
import type { ThemeDef } from "./types.ts";

export { manifest };
export type { IconAlias, IconName, ThemeId };
export type { GroupDef, IconEntry, Manifest, ThemeDef, ThemeFallback } from "./types.ts";
export type { RenderedIcon } from "./render.ts";

// ============================================================================
//  Themes
// ============================================================================

export const DEFAULT_THEME: ThemeId = "modern";

export const themes: ThemeDef[] = manifest.themes;

const THEMES_BY_ID = new Map<string, ThemeDef>();
for (const t of themes) {
	THEMES_BY_ID.set(t.id, t);
	for (const a of t.aliases ?? []) THEMES_BY_ID.set(a, t);
}

/** A theme id or alias ("smooth") -> its theme id, or undefined */
export function normaliseTheme(id?: string | null): ThemeId | undefined {
	return id ? (THEMES_BY_ID.get(id)?.id as ThemeId | undefined) : undefined;
}

export function isTheme(id?: string | null): id is ThemeId {
	return normaliseTheme(id) !== undefined;
}

export function getTheme(id: string): ThemeDef {
	return THEMES_BY_ID.get(id) ?? THEMES_BY_ID.get(DEFAULT_THEME)!;
}

// ============================================================================
//  Icon ids: plain ("sword") follows the theme, pinned ("pixel:sword") doesn't
// ============================================================================

/** "pixel:sword" -> { id: "sword", theme: "pixel" }; "sword" -> { id: "sword" } */
export function splitIconId(id: string): { id: string; theme?: ThemeId } {
	const colon = id.indexOf(":");
	if (colon > 0) {
		const theme = normaliseTheme(id.slice(0, colon));
		if (theme) return { id: id.slice(colon + 1), theme };
	}
	return { id };
}

/** An id pinned to a theme, or plain to follow the theme */
export function joinIconId(id: string, theme?: ThemeId): string {
	return theme ? `${theme}:${id}` : id;
}

// ============================================================================
//  Names
// ============================================================================

/** Every canonical icon name, sorted */
export const iconNames = Object.keys(manifest.icons).sort() as IconName[];

/** A name or alias (pinned or not) -> its canonical name, or undefined */
export function canonicalName(id: string): IconName | undefined {
	const bare = splitIconId(id).id;
	if (bare in manifest.icons) return bare as IconName;
	const target = manifest.aliases[bare];
	return target ? (target as IconName) : undefined;
}

// ============================================================================
//  Resolve: id + theme -> drawing
// ============================================================================

export interface ResolvedIcon extends RenderedIcon {
	/** Canonical name drawn (the library fallback icon for unknown ids) */
	name: IconName;
	theme: ThemeId;
	/** false when the theme hasn't drawn this icon and it uses the fallback */
	drawn: boolean;
	/** true when the id was unknown and the library fallback icon was drawn */
	unknown: boolean;
	/** The whole <svg> document */
	svg: string;
}

export interface ResolveOptions {
	/** Sets width and height on the <svg> */
	size?: number;
}

/**
 * Resolve an icon id for a theme. A pinned id wins over the theme given;
 * aliases resolve to their canonical name; an icon the theme hasn't drawn
 * uses the Modern shape restroked by the theme's fallback rule; an unknown
 * id draws the library fallback icon.
 */
export function resolveIcon(id: string, theme: string = DEFAULT_THEME, options: ResolveOptions = {}): ResolvedIcon {
	const pinned = splitIconId(id);
	const themeId = pinned.theme ?? normaliseTheme(theme) ?? DEFAULT_THEME;
	const def = getTheme(themeId);
	const known = canonicalName(pinned.id);
	const name = known ?? (manifest.fallback as IconName);

	// ---- The theme's own drawing, else the Modern one ----
	const own = drawings[themeId]?.[name];
	const drawing = own ?? drawings.modern[name];
	const rendered = renderIcon(drawing, def, own !== undefined);

	return {
		...rendered,
		name,
		theme: themeId,
		drawn: own !== undefined,
		unknown: known === undefined,
		svg: toSvgString(rendered, options.size),
	};
}

/** Shorthand: the SVG document for an id in a theme */
export function iconSvg(id: string, theme?: string, size?: number): string {
	return resolveIcon(id, theme, { size }).svg;
}
