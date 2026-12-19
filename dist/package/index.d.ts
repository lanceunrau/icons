import { manifest } from "./generated/data.ts";
import type { IconAlias, IconName, ThemeId } from "./generated/data.ts";
import { type RenderedIcon } from "./render.ts";
import type { ThemeDef } from "./types.ts";
export { manifest };
export type { IconAlias, IconName, ThemeId };
export type { GroupDef, IconEntry, Manifest, ThemeDef, ThemeFallback } from "./types.ts";
export type { RenderedIcon } from "./render.ts";
export declare const DEFAULT_THEME: ThemeId;
export declare const themes: ThemeDef[];
/** A theme id or alias ("smooth") -> its theme id, or undefined */
export declare function normaliseTheme(id?: string | null): ThemeId | undefined;
export declare function isTheme(id?: string | null): id is ThemeId;
export declare function getTheme(id: string): ThemeDef;
/** "pixel:sword" -> { id: "sword", theme: "pixel" }; "sword" -> { id: "sword" } */
export declare function splitIconId(id: string): {
    id: string;
    theme?: ThemeId;
};
/** An id pinned to a theme, or plain to follow the theme */
export declare function joinIconId(id: string, theme?: ThemeId): string;
/** Every canonical icon name, sorted */
export declare const iconNames: IconName[];
/** A name or alias (pinned or not) -> its canonical name, or undefined */
export declare function canonicalName(id: string): IconName | undefined;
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
export declare function resolveIcon(id: string, theme?: string, options?: ResolveOptions): ResolvedIcon;
/** Shorthand: the SVG document for an id in a theme */
export declare function iconSvg(id: string, theme?: string, size?: number): string;
