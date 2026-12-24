// ============================================================================
//  Controls: the shared buttons, tabs, dropdowns and date pickers
// ============================================================================

import type { Metadata } from "next";
import { ButtonDemo, DateDemo, DropdownDemo, TabDemo } from "@/components/ControlDemos";
import { Panels } from "@/components/Panels";
import { sizeOf } from "@/lib/tokens";

export const metadata: Metadata = { title: "Controls" };

// ----------------------------------------------------------------------------
//  Sizes listed at the top
// ----------------------------------------------------------------------------

const SIZES = [
	{ label: "Buttons, tabs, dropdowns, date fields", token: "--button-height" },
	{ label: "The same in Settings, and small buttons", token: "--button-height-small" },
	{ label: "Dropdown options", token: "--option-height" },
	{ label: "Calendar days", token: "--calendar-day" },
	{ label: "Calendar month arrows", token: "--calendar-arrow" },
	{ label: "Control corners", token: "--radius-control" },
	{ label: "Card and menu corners", token: "--radius" },
	{ label: "Outline", token: "--outline-width" },
	{ label: "Selected tab outline", token: "--select-width" },
	{ label: "Focus ring", token: "--focus-width" },
];

// ----------------------------------------------------------------------------
//  Page
// ----------------------------------------------------------------------------

export default function ControlsPage() {
	return (
		<div className="guide">
			<h1>Controls</h1>
			<p className="guide-lead">
				The buttons, tabs, dropdowns and date pickers every app shares. They all work: try them with the mouse and the keyboard. Phone panels use the
				touch sizes.
			</p>

			{/* ---- Sizes, from ui/tokens.css ---- */}
			<section className="guide-section">
				<h2>Sizes</h2>
				<table className="tokens">
					<thead>
						<tr>
							<th>What</th>
							<th>Mouse</th>
							<th>Touch</th>
							<th>Token</th>
						</tr>
					</thead>
					<tbody>
						{SIZES.map((s) => (
							<tr key={s.token}>
								<td>{s.label}</td>
								<td>{sizeOf(s.token).mouse}</td>
								<td>{sizeOf(s.token).touch}</td>
								<td>
									<code>{s.token}</code>
								</td>
							</tr>
						))}
						<tr>
							<td>Header (phones are under 760px wide)</td>
							<td>{sizeOf("--header-height").mouse}</td>
							<td>{sizeOf("--header-height-phone").mouse}</td>
							<td>
								<code>--header-height</code>, <code>--header-height-phone</code>
							</td>
						</tr>
					</tbody>
				</table>
			</section>

			{/* ---- One section per control ---- */}
			<section className="guide-section">
				<h2>Buttons</h2>
				<p>One primary button per area at most. A button that does something shows its icon, a thin divider, then its label.</p>
				<Panels>
					<ButtonDemo />
				</Panels>
			</section>
			<section className="guide-section">
				<h2>Tabs</h2>
				<p>The selected tab is outlined. A row that doesn&apos;t fit scrolls sideways. Two to four options that switch a view use the segmented choice.</p>
				<Panels>
					<TabDemo />
				</Panels>
			</section>
			<section className="guide-section">
				<h2>Dropdowns</h2>
				<p>For choosing one from a list. The outline turns the accent color while the list is open.</p>
				<Panels>
					<DropdownDemo />
				</Panels>
			</section>
			<section className="guide-section">
				<h2>Date pickers</h2>
				<p>A dropdown whose list is a month calendar. Weeks start on Monday, and dates follow the browser&apos;s language.</p>
				<Panels>
					<DateDemo />
				</Panels>
			</section>
		</div>
	);
}
