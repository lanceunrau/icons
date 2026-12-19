import type { CSSProperties } from "react";
export interface IconProps {
    /** Icon name, alias or pinned id ("pixel:sword") */
    name: string;
    /** Theme id ("modern", "classic", "pixel", "weird"; "smooth" and "elegant" work too) */
    theme?: string;
    /** Width and height in px (default 24) */
    size?: number;
    className?: string;
    style?: CSSProperties;
    /** Accessible name; without it the icon is hidden from screen readers */
    title?: string;
}
export declare function Icon({ name, theme, size, className, style, title }: IconProps): import("react").JSX.Element;
