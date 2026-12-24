"use client";

// ============================================================================
//  Demos for the Controls page: the shared components, working
// ============================================================================

import { useState } from "react";
import { Button, Calendar, DateField, Dropdown, IconButton, OptionList, Segments, Tabs } from "@/package/src/controls/index.ts";

// ----------------------------------------------------------------------------
//  A labelled row
// ----------------------------------------------------------------------------

function Row({ label, small, children }: { label: string; small?: boolean; children: React.ReactNode }) {
	return (
		<div className={small ? "small-controls" : undefined}>
			<p className="demo-label">{label}</p>
			<div className="demo-row">{children}</div>
		</div>
	);
}

// ----------------------------------------------------------------------------
//  Buttons
// ----------------------------------------------------------------------------

export function ButtonDemo() {
	const [preview, setPreview] = useState(true);
	return (
		<div className="demo">
			<Row label="Primary and secondary">
				<Button kind="primary">Continue</Button>
				<Button>Not now</Button>
				<Button disabled>Disabled</Button>
			</Row>
			<Row label="Actions: icon, divider, label">
				<Button icon="check">Save changes</Button>
				<Button icon="plus">Add</Button>
				<Button icon="pause">Pause</Button>
				<Button icon="eyes" pressed={preview} onClick={() => setPreview(!preview)}>
					Preview
				</Button>
			</Row>
			<Row label="Danger, and the last step of a delete">
				<Button kind="danger" icon="trash">
					Delete
				</Button>
				<Button kind="danger-confirm" icon="trash">
					Delete
				</Button>
			</Row>
			<Row label="Small, 40px">
				<Button small kind="primary">
					Continue
				</Button>
				<Button small icon="close">
					Cancel
				</Button>
			</Row>
			<Row label="Icon only">
				<IconButton icon="plus" label="Add" />
				<IconButton icon="trash" label="Delete" />
				<IconButton icon="close" label="Close" />
			</Row>
		</div>
	);
}

// ----------------------------------------------------------------------------
//  Tabs
// ----------------------------------------------------------------------------

const TABS = ["Overview", "Activity", "Files", "Members", "History"].map((label) => ({ id: label.toLowerCase(), label }));
const VIEWS = ["Day", "Week", "Month"].map((label) => ({ id: label.toLowerCase(), label }));

export function TabDemo() {
	const [tab, setTab] = useState("overview");
	const [setting, setSetting] = useState("overview");
	const [view, setView] = useState("week");
	return (
		<div className="demo">
			<div>
				<p className="demo-label">Tabs, 48px</p>
				<Tabs label="Sections" choices={TABS} value={tab} onChange={setTab} />
			</div>
			<div className="small-controls">
				<p className="demo-label">In Settings, 40px</p>
				<Tabs label="Settings sections" choices={TABS.slice(0, 3)} value={setting} onChange={setSetting} />
			</div>
			<Row label="Segmented choice, 40px">
				<Segments label="View" choices={VIEWS} value={view} onChange={setView} />
			</Row>
		</div>
	);
}

// ----------------------------------------------------------------------------
//  Dropdowns
// ----------------------------------------------------------------------------

const OPTIONS = [
	{ value: "sword", label: "Sword", icon: "sword", group: "Gear" },
	{ value: "shield", label: "Shield", icon: "shield", group: "Gear" },
	{ value: "bell", label: "Bell", icon: "bell", group: "Interface" },
	{ value: "search", label: "Search", icon: "search", group: "Interface" },
];

export function DropdownDemo() {
	const [first, setFirst] = useState("sword");
	const [second, setSecond] = useState("");
	const [setting, setSetting] = useState("bell");
	return (
		<div className="demo">
			<Row label="Chosen, and nothing chosen yet">
				<Dropdown label="Icon" options={OPTIONS} value={first} onChange={setFirst} />
				<Dropdown label="Second icon" placeholder="Choose an icon" options={OPTIONS} value={second} onChange={setSecond} />
			</Row>
			<Row label="In Settings, 40px" small>
				<Dropdown label="Settings icon" options={OPTIONS} value={setting} onChange={setSetting} />
			</Row>
			<div>
				<p className="demo-label">The list</p>
				<div className="menu-surface">
					<OptionList label="Icon list" options={OPTIONS} value={first} onPick={setFirst} />
				</div>
			</div>
		</div>
	);
}

// ----------------------------------------------------------------------------
//  Date pickers
// ----------------------------------------------------------------------------

export function DateDemo() {
	const [date, setDate] = useState("2026-12-24");
	const [due, setDue] = useState("");
	const [setting, setSetting] = useState("2027-01-04");
	return (
		<div className="demo">
			<Row label="With a date, and without">
				<DateField label="Start" value={date} onChange={setDate} />
				<DateField label="Due" value={due} onChange={setDue} />
			</Row>
			<Row label="In Settings, 40px" small>
				<DateField label="Settings date" value={setting} required onChange={setSetting} />
			</Row>
			<div>
				<p className="demo-label">The calendar (nothing before 7 December)</p>
				<div className="menu-surface menu-surface--calendar">
					<Calendar value={date} min="2026-12-07" onPick={setDate} />
				</div>
			</div>
		</div>
	);
}
