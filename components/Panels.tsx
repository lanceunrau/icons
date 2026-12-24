// ============================================================================
//  Panels: the same thing in light and dark, at desktop and phone widths
// ----------------------------------------------------------------------------
//  data-scheme picks the colours and data-pointer the mouse or touch sizes
//  (ui/tokens.css), so every version shows on any screen.
// ============================================================================

const SCHEMES = [
	{ id: "light", label: "Light" },
	{ id: "dark", label: "Dark" },
];

const WIDTHS = [
	{ pointer: "mouse", label: "Desktop" },
	{ pointer: "touch", label: "Phone" },
];

export function Panels({ children }: { children: React.ReactNode }) {
	return WIDTHS.map((w) => (
		<div key={w.pointer} className="panels">
			{SCHEMES.map((s) => (
				<div key={s.id} className="panel" data-scheme={s.id} data-pointer={w.pointer}>
					<p className="panel-name">
						{w.label}, {s.label.toLowerCase()}
					</p>
					{children}
				</div>
			))}
		</div>
	));
}
