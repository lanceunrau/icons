// ============================================================================
//  Colors and type
// ============================================================================

import type { Metadata } from "next";
import { Panels } from "@/components/Panels";
import { PALETTE } from "@/lib/palette";
import { colorTokens, sizeOf } from "@/lib/tokens";

export const metadata: Metadata = { title: "Colors and type" };

// ----------------------------------------------------------------------------
//  Type samples, largest first
// ----------------------------------------------------------------------------

const TYPE = [
	{ token: "--font-size-title", use: "Page titles", strong: true },
	{ token: "--font-size-heading", use: "Section headings", strong: true },
	{ token: "--font-size-control", use: "Text in controls", strong: false },
	{ token: "--font-size-body", use: "Body text", strong: false },
	{ token: "--font-size-small", use: "Group headings and notes", strong: false },
	{ token: "--font-size-tiny", use: "Calendar weekdays", strong: false },
];

function TypeSamples() {
	return TYPE.map(({ token, use, strong }) => {
		const { mouse, touch } = sizeOf(token);
		return (
			<p key={token} className="type-sample" style={{ fontSize: `var(${token})`, fontWeight: strong ? "var(--font-weight-strong)" : undefined }}>
				{use}
				<code>
					{token} {mouse === touch ? mouse : `${mouse}, ${touch} on touch`}
				</code>
			</p>
		);
	});
}

// ----------------------------------------------------------------------------
//  Page
// ----------------------------------------------------------------------------

export default function ColorsAndTypePage() {
	return (
		<div className="guide">
			<h1>Colors and type</h1>
			<p className="guide-lead">
				Foundry&apos;s default colors and text sizes, read from <code>ui/tokens.css</code>. An app keeps the names and can set its own values.
			</p>

			{/* ---- Colour tokens: one panel per scheme ---- */}
			<section className="guide-section">
				<h2>Colors</h2>
				<div className="panels">
					{(["light", "dark"] as const).map((scheme) => (
						<div key={scheme} className="panel" data-scheme={scheme}>
							<p className="panel-name">{scheme === "light" ? "Light" : "Dark"}</p>
							<ul className="colors">
								{colorTokens.map((c) => (
									<li key={c.name}>
										<span className="color-chip" style={{ background: `var(${c.name})` }} />
										<code>{c.name}</code>
										<span className="color-value">{c[scheme]}</span>
									</li>
								))}
							</ul>
						</div>
					))}
				</div>
			</section>

			{/* ---- Swatches people pick from ---- */}
			<section className="guide-section">
				<h2>Swatches</h2>
				<p>The eight colors people can pick from in the apps. They&apos;re the same in light and dark.</p>
				<ul className="colors">
					{PALETTE.map((s) => (
						<li key={s.name}>
							<span className="color-chip" style={{ background: s.hex }} />
							{s.name} <span className="color-value">{s.hex}</span>
						</li>
					))}
				</ul>
			</section>

			{/* ---- Type ---- */}
			<section className="guide-section">
				<h2>Type</h2>
				<p>The system font. Text in controls is 16px on touch screens, so phones don&apos;t zoom in.</p>
				<Panels>
					<TypeSamples />
				</Panels>
			</section>
		</div>
	);
}
