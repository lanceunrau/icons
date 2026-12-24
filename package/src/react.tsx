// ============================================================================
//  @lanceunrau/foundry/react: <Icon name="sword" theme="pixel" />
// ----------------------------------------------------------------------------
//  A thin wrapper over resolveIcon. React is an optional peer dependency of
//  the package; nothing else is imported.
// ============================================================================

import type { CSSProperties } from "react";
import { resolveIcon } from "./index.ts";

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

// ----------------------------------------------------------------------------
//  SVG attribute names -> React prop names
// ----------------------------------------------------------------------------

function toReactProps(attrs: Record<string, string>): Record<string, string> {
	const out: Record<string, string> = {};
	for (const [k, v] of Object.entries(attrs)) {
		out[k.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())] = v;
	}
	return out;
}

// ----------------------------------------------------------------------------
//  Component
// ----------------------------------------------------------------------------

export function Icon({ name, theme, size = 24, className, style, title }: IconProps) {
	const icon = resolveIcon(name, theme);
	const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true };
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width={size}
			height={size}
			{...toReactProps(icon.attrs)}
			{...a11y}
			className={className}
			style={style}
			data-icon={icon.name}
			data-drawn={icon.drawn ? undefined : "false"}
			dangerouslySetInnerHTML={{ __html: icon.body }}
		/>
	);
}
