"use client";

// ============================================================================
//  Demos for the Controls page: the shared components, working
// ============================================================================

import { useId, useState } from "react";
import {
	Button,
	ButtonGroup,
	Calendar,
	Checkbox,
	DateField,
	Dropdown,
	IconButton,
	OptionList,
	RadioGroup,
	Segments,
	Switch,
	Tabs,
	ToggleGroup,
} from "@/package/src/controls/index.ts";

// ----------------------------------------------------------------------------
//  A labelled row
// ----------------------------------------------------------------------------

function Row({ label, children }: { label: string; children: React.ReactNode }) {
	return (
		<div>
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

const LOREM: Record<string, string> = {
	Overview:
		"Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.",
	Activity: "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
	Files: "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
	Members: "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium.",
	History: "Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores.",
};
const TABS = Object.keys(LOREM).map((label) => ({ id: label, label }));

function SampleSection({ title }: { title: string }) {
	return (
		<>
			<h3 className="sample-title">{title}</h3>
			<p className="sample-text">{LOREM[title]}</p>
		</>
	);
}

export function TabDemo() {
	const [tab, setTab] = useState("Overview");
	const [small, setSmall] = useState("Activity");
	return (
		<div className="demo">
			<div>
				<p className="demo-label">Tabs, 48px</p>
				<Tabs label="Sections" choices={TABS} value={tab} onChange={setTab}>
					<SampleSection title={tab} />
				</Tabs>
			</div>
			<div>
				<p className="demo-label">Small, 40px</p>
				<Tabs small label="Small sections" choices={TABS.slice(0, 3)} value={small} onChange={setSmall}>
					<SampleSection title={small} />
				</Tabs>
			</div>
		</div>
	);
}

// ----------------------------------------------------------------------------
//  Choices
// ----------------------------------------------------------------------------

const VIEWS = ["Day", "Week", "Month"].map((label) => ({ id: label, label }));
const LAYOUTS = [
	{ id: "grid", label: "Grid", icon: "layout-grid" },
	{ id: "list", label: "List", icon: "list" },
];
const DAYS = ["Mon", "Tue", "Wed", "Thu"].map((label) => ({ id: label, label }));
const SORTS = [
	{ id: "name", label: "Name" },
	{ id: "newest", label: "Newest first" },
	{ id: "rating", label: "Rating", disabled: true },
];
const PLANS = [
	{ id: "daily", label: "Every day", hint: "Lorem ipsum dolor sit amet" },
	{ id: "weekly", label: "Once a week", hint: "Consectetur adipiscing elit" },
];
const EXTRAS = ["Icons", "Colors"];

export function ChoiceDemo() {
	const [range, setRange] = useState("Week");
	const [layout, setLayout] = useState("grid");
	const [days, setDays] = useState(["Mon", "Wed"]);
	const [view, setView] = useState("Week");
	const [sort, setSort] = useState("name");
	const [plan, setPlan] = useState("daily");
	const [extras, setExtras] = useState(["Icons"]);
	const [sync, setSync] = useState(true);
	const [sound, setSound] = useState(false);
	return (
		<div className="demo">
			{/* ---- Button groups ---- */}
			<Row label="Button group: choose one">
				<ButtonGroup label="Range" choices={VIEWS} value={range} onChange={setRange} />
			</Row>
			<Row label="Button group: choose any">
				<ToggleGroup label="Days" choices={DAYS} value={days} onChange={setDays} />
			</Row>
			<Row label="Small, 40px, with icons">
				<ButtonGroup small label="Layout" choices={LAYOUTS} value={layout} onChange={setLayout} />
				<ButtonGroup small label="Layout, icons only" choices={LAYOUTS.map((l) => ({ ...l, iconOnly: true }))} value={layout} onChange={setLayout} />
			</Row>
			<Row label="Segmented choice, 40px">
				<Segments label="View" choices={VIEWS} value={view} onChange={setView} />
			</Row>

			{/* ---- Radio buttons ---- */}
			<div>
				<p className="demo-label">Radio buttons</p>
				<RadioGroup small label="Sort by" choices={SORTS} value={sort} onChange={setSort} />
			</div>
			<div>
				<p className="demo-label">Radio cards</p>
				<RadioGroup cards label="How often" choices={PLANS} value={plan} onChange={setPlan} />
			</div>

			{/* ---- Checkboxes: the first one stands for the rest ---- */}
			<div>
				<p className="demo-label">Checkboxes</p>
				<div className="choices">
					<Checkbox
						small
						label="Everything"
						checked={extras.length === EXTRAS.length}
						mixed={extras.length > 0 && extras.length < EXTRAS.length}
						onChange={(on) => setExtras(on ? EXTRAS : [])}
					/>
					{EXTRAS.map((name) => (
						<Checkbox
							key={name}
							small
							label={name}
							checked={extras.includes(name)}
							onChange={(on) => setExtras(on ? [...extras, name] : extras.filter((e) => e !== name))}
						/>
					))}
				</div>
			</div>

			{/* ---- Switches ---- */}
			<div>
				<p className="demo-label">Switches</p>
				<Switch label="Sync" hint="Lorem ipsum dolor sit amet" checked={sync} onChange={setSync} />
				<Switch label="Sounds" checked={sound} onChange={setSound} />
				<Switch label="Not available" checked={false} disabled onChange={() => {}} />
			</div>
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
	const [small, setSmall] = useState("bell");
	return (
		<div className="demo">
			<Row label="Chosen, and nothing chosen yet">
				<Dropdown label="Icon" options={OPTIONS} value={first} onChange={setFirst} />
				<Dropdown label="Second icon" placeholder="Choose an icon" options={OPTIONS} value={second} onChange={setSecond} />
			</Row>
			<Row label="Small, 40px">
				<Dropdown small label="Small icon" options={OPTIONS} value={small} onChange={setSmall} />
			</Row>
			<div>
				<p className="demo-label">How the open list looks</p>
				<div className="menu-surface" inert>
					<OptionList id={useId()} label="Icon list" options={OPTIONS} value={first} active={1} />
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
	const [small, setSmall] = useState("2027-01-04");
	return (
		<div className="demo">
			<Row label="With a date, and without">
				<DateField label="Start" value={date} onChange={setDate} />
				<DateField label="Due" value={due} onChange={setDue} />
			</Row>
			<Row label="Small, 40px">
				<DateField small label="Small date" value={small} required onChange={setSmall} />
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
