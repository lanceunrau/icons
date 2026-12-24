// ============================================================================
//  Buttons
// ============================================================================

import type { ButtonHTMLAttributes } from "react";
import { Icon } from "../react.tsx";

export type ButtonKind = "primary" | "secondary" | "danger" | "danger-confirm";

// ----------------------------------------------------------------------------
//  Button: with an icon, it shows the icon, a thin divider, then the label
// ----------------------------------------------------------------------------

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	kind?: ButtonKind;
	/** 40px, for buttons inside cards and rows */
	small?: boolean;
	/** Icon name for a button that does something */
	icon?: string;
	/** An on/off action (Preview): true while it's on */
	pressed?: boolean;
}

export function Button({ kind = "secondary", small, icon, pressed, className, children, ...rest }: ButtonProps) {
	const classes = ["btn", kind !== "secondary" && `btn--${kind}`, small && "btn--small", className].filter(Boolean).join(" ");
	return (
		<button type="button" aria-pressed={pressed} {...rest} className={classes}>
			{icon && (
				<>
					<Icon name={icon} size={15} />
					<span className="btn__divider" aria-hidden="true" />
				</>
			)}
			{children}
		</button>
	);
}

// ----------------------------------------------------------------------------
//  Icon-only button
// ----------------------------------------------------------------------------

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
	icon: string;
	/** What it does, for screen readers and the tooltip */
	label: string;
	/** Icon size in px */
	size?: number;
}

export function IconButton({ icon, label, size = 18, className, ...rest }: IconButtonProps) {
	return (
		<button type="button" aria-label={label} title={label} {...rest} className={className ? `icon-btn ${className}` : "icon-btn"}>
			<Icon name={icon} size={size} />
		</button>
	);
}
