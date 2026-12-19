"use client";

// ============================================================================
//  Controls: theme switch, size slider, colour picker
// ============================================================================

import { SIZE_MAX, SIZE_MIN, themes, type ThemeId, type ViewSettings } from "@/lib/library";

interface Props {
	view: ViewSettings;
	onChange: (next: Partial<ViewSettings>) => void;
}

// ----------------------------------------------------------------------------
//  Theme switch
// ----------------------------------------------------------------------------

export function ThemeSwitch({ view, onChange }: Props) {
	return (
		<div className="segmented" role="radiogroup" aria-label="Theme">
			{themes.map((t) => (
				<button
					key={t.id}
					type="button"
					role="radio"
					aria-checked={view.theme === t.id}
					className={view.theme === t.id ? "on" : ""}
					title={t.subtitle}
					onClick={() => onChange({ theme: t.id as ThemeId })}
				>
					{t.name}
				</button>
			))}
		</div>
	);
}

// ----------------------------------------------------------------------------
//  Size and colour
// ----------------------------------------------------------------------------

export function SizeColour({ view, onChange }: Props) {
	return (
		<div className="size-colour">
			<label className="size">
				<span>Size</span>
				<input
					type="range"
					min={SIZE_MIN}
					max={SIZE_MAX}
					step={2}
					value={view.size}
					onChange={(e) => onChange({ size: Number(e.target.value) })}
				/>
				<output>{view.size}px</output>
			</label>
			<label className="colour">
				<span>Colour</span>
				<input type="color" value={view.color || "#1f2328"} onChange={(e) => onChange({ color: e.target.value })} />
			</label>
			{view.color && (
				<button type="button" className="link-button" onClick={() => onChange({ color: "" })}>
					Reset
				</button>
			)}
		</div>
	);
}
