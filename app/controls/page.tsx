// ============================================================================
//  Controls: the shared buttons, tabs, choices, dropdowns and date pickers
// ============================================================================

import type { Metadata } from "next";
import { ButtonDemo, ChoiceDemo, DateDemo, DropdownDemo, TabDemo } from "@/components/ControlDemos";
import { Panels } from "@/components/Panels";
import { sizeOf } from "@/lib/tokens";

export const metadata: Metadata = { title: "Controls" };

// ----------------------------------------------------------------------------
//  Sizes listed at the top
// ----------------------------------------------------------------------------

const SIZES = [
	{ label: "Buttons, tabs, dropdowns, date fields", token: "--button-height" },
	{ label: "The small version of each", token: "--button-height-small" },
	{ label: "Dropdown options", token: "--option-height" },
	{ label: "Calendar days", token: "--calendar-day" },
	{ label: "Calendar month arrows", token: "--calendar-arrow" },
	{ label: "Radio button and checkbox marks", token: "--choice-mark" },
	{ label: "Control corners", token: "--radius-control" },
	{ label: "Checkbox corners", token: "--radius-check" },
	{ label: "Card and menu corners", token: "--radius" },
	{ label: "Outline", token: "--outline-width" },
	{ label: "Curve where a tab meets its box", token: "--tab-flare" },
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
				The buttons, tabs, choices, dropdowns and date pickers every app shares. They all work: try them with the mouse and the keyboard. Phone panels use the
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
				<p>The selected tab and its content are one shape. A row that doesn&apos;t fit scrolls sideways.</p>
				<Panels>
					<TabDemo />
				</Panels>
			</section>
			<section className="guide-section">
				<h2>Choices</h2>
				<p>For a few options that all stay in view. Longer lists use a dropdown. Switches take effect at once; checkboxes wait for the form to be saved.</p>
				<Panels>
					<ChoiceDemo />
				</Panels>
			</section>
			<section className="guide-section">
				<h2>Dropdowns</h2>
				<p>For choosing one from a list. Click one and start typing to search it.</p>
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
