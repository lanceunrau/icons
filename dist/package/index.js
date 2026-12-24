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
import { drawings, manifest } from "./generated/data.js";
import { renderIcon, toSvgString } from "./render.js";
export { manifest };
// ============================================================================
//  Themes
// ============================================================================
export const DEFAULT_THEME = "modern";
export const themes = manifest.themes;
const THEMES_BY_ID = new Map();
for (const t of themes) {
    THEMES_BY_ID.set(t.id, t);
    for (const a of t.aliases ?? [])
        THEMES_BY_ID.set(a, t);
}
/** A theme id or alias ("smooth") -> its theme id, or undefined */
export function normaliseTheme(id) {
    return id ? THEMES_BY_ID.get(id)?.id : undefined;
}
export function isTheme(id) {
    return normaliseTheme(id) !== undefined;
}
export function getTheme(id) {
    return THEMES_BY_ID.get(id) ?? THEMES_BY_ID.get(DEFAULT_THEME);
}
// ============================================================================
//  Icon ids: plain ("sword") follows the theme, pinned ("pixel:sword") doesn't
// ============================================================================
/** "pixel:sword" -> { id: "sword", theme: "pixel" }; "sword" -> { id: "sword" } */
export function splitIconId(id) {
    const colon = id.indexOf(":");
    if (colon > 0) {
        const theme = normaliseTheme(id.slice(0, colon));
        if (theme)
            return { id: id.slice(colon + 1), theme };
    }
    return { id };
}
/** An id pinned to a theme, or plain to follow the theme */
export function joinIconId(id, theme) {
    return theme ? `${theme}:${id}` : id;
}
// ============================================================================
//  Names
// ============================================================================
/** Every canonical icon name, sorted */
export const iconNames = Object.keys(manifest.icons).sort();
/** A name or alias (pinned or not) -> its canonical name, or undefined */
export function canonicalName(id) {
    const bare = splitIconId(id).id;
    if (bare in manifest.icons)
        return bare;
    const target = manifest.aliases[bare];
    return target ? target : undefined;
}
/**
 * Resolve an icon id for a theme. A pinned id wins over the theme given;
 * aliases resolve to their canonical name; an icon the theme hasn't drawn
 * uses the Modern shape restroked by the theme's fallback rule; an unknown
 * id draws the library fallback icon.
 */
export function resolveIcon(id, theme = DEFAULT_THEME, options = {}) {
    const pinned = splitIconId(id);
    const themeId = pinned.theme ?? normaliseTheme(theme) ?? DEFAULT_THEME;
    const def = getTheme(themeId);
    const known = canonicalName(pinned.id);
    const name = known ?? manifest.fallback;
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
export function iconSvg(id, theme, size) {
    return resolveIcon(id, theme, { size }).svg;
}
