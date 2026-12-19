import type { Drawing, ThemeDef } from "./types.ts";
export interface RenderedIcon {
    /** Root <svg> attributes, SVG spelling (stroke-width, not strokeWidth) */
    attrs: Record<string, string>;
    /** Inner markup */
    body: string;
}
/** Attributes for a theme's own drawing (drawn) or its fallback (not drawn) */
export declare function rootAttrs(theme: ThemeDef, drawn: boolean): Record<string, string>;
export declare function renderIcon(drawing: Drawing, theme: ThemeDef, drawn: boolean): RenderedIcon;
/** A standalone SVG document; size sets width and height */
export declare function toSvgString(icon: RenderedIcon, size?: number): string;
/** One path per tone; each row's runs of a tone become rectangles of cell x cell units */
export declare function pixelGridToBody(grid: string[], tones: Record<string, number>, cell?: number): string;
