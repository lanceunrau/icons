"use client";

// ============================================================================
//  Controls: theme tabs, size slider, colour picker
// ============================================================================

import { Icon } from "@/package/src/react.tsx";
import { SwatchPicker } from "./SwatchPicker";
import { iconNames, manifest, SIZE_MAX, SIZE_MIN, themes, type ThemeId, type ViewSettings } from "@/lib/library";

interface Props {
	view: ViewSettings;
	onChange: (next: Partial<ViewSettings>) => void;
}

// ----------------------------------------------------------------------------
//  Theme tabs: one large tab per theme, with a sample icon in its style
// ----------------------------------------------------------------------------

/** Drawn by every theme, so each tab shows the theme's own style */
const SAMPLE_ICON = "crown";

export function ThemeTabs({ view, onChange }: Props) {
	return (
		<div className="theme-tabs" role="tablist" aria-label="Theme">
			{themes.map((t) => {
				const drawn = iconNames.filter((n) => manifest.icons[n].themes[t.id]).length;
				return (
					<button
						key={t.id}
						type="button"
						role="tab"
						aria-selected={view.theme === t.id}
						className={view.theme === t.id ? "theme-tab on" : "theme-tab"}
						onClick={() => onChange({ theme: t.id as ThemeId })}
					>
						<span className="theme-tab-icon">
							<Icon name={SAMPLE_ICON} theme={t.id} size={32} />
						</span>
						<span className="theme-tab-text">
							<span className="theme-tab-name">{t.name}</span>
							<span className="theme-tab-sub">{t.subtitle}</span>
							<span className="theme-tab-count">
								{drawn} of {iconNames.length} drawn
							</span>
						</span>
					</button>
				);
			})}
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
					style={{ "--fill": `${((view.size - SIZE_MIN) / (SIZE_MAX - SIZE_MIN)) * 100}%` } as React.CSSProperties}
					onChange={(e) => onChange({ size: Number(e.target.value) })}
				/>
				<output>{view.size}px</output>
			</label>
			<label className="toggle">
				<input
					type="checkbox"
					role="switch"
					checked={view.labels}
					onChange={(e) => onChange({ labels: e.target.checked })}
				/>
				<span className="toggle-track" aria-hidden="true" />
				<span>Labels</span>
			</label>
			<label className="toggle">
				<input
					type="checkbox"
					role="switch"
					checked={view.groups}
					onChange={(e) => onChange({ groups: e.target.checked })}
				/>
				<span className="toggle-track" aria-hidden="true" />
				<span>Groups</span>
			</label>
			<div className="colour">
				<span>Colour</span>
				<SwatchPicker selected={view.color} label="Icon colour" onPick={(hex) => onChange({ color: hex })} />
			</div>
		</div>
	);
}
