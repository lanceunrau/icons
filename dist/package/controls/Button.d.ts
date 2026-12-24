import type { ButtonHTMLAttributes } from "react";
export type ButtonKind = "primary" | "secondary" | "danger" | "danger-confirm";
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    kind?: ButtonKind;
    /** 40px, for buttons inside cards and rows */
    small?: boolean;
    /** Icon name for a button that does something */
    icon?: string;
    /** An on/off action (Preview): true while it's on */
    pressed?: boolean;
}
export declare function Button({ kind, small, icon, pressed, className, children, ...rest }: ButtonProps): import("react").JSX.Element;
export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
    icon: string;
    /** What it does, for screen readers and the tooltip */
    label: string;
    /** Icon size in px */
    size?: number;
}
export declare function IconButton({ icon, label, size, className, ...rest }: IconButtonProps): import("react").JSX.Element;
