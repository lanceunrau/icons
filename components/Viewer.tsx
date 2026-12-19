"use client";

// ============================================================================
//  Viewer: the grid of every icon
// ============================================================================

import Link from "next/link";
import { useMemo } from "react";
import { Icon } from "@/package/src/react.tsx";
import { iconNames, manifest, marksFor, viewQuery } from "@/lib/library";
import { SizeColour, ThemeSwitch } from "./Controls";
import { Marks } from "./Marks";
import { useView } from "./useView";

// ----------------------------------------------------------------------------
//  Filters
// ----------------------------------------------------------------------------

const FILTERS = [
	{ id: "", label: "All icons" },
	{ id: "drawn", label: "Drawn in this theme" },
	{ id: "missing", label: "Not drawn in this theme" },
	{ id: "lucide", label: "Modern from Lucide" },
	{ id: "standin", label: "Modern stand-ins" },
];

const EXTRA_KEYS = ["q", "group", "filter"];

/** Words an icon is found by */
const SEARCH_TEXT = Object.fromEntries(
	iconNames.map((n) => {
		const e = manifest.icons[n];
		return [n, [n, e.label, ...e.aliases, ...e.tags].join(" ").toLowerCase()];
	}),
);

export function Viewer() {
	const { view, extra, update } = useView(EXTRA_KEYS);
	const { q, group, filter } = extra;

	// ---- Search words, then group, then filter ----
	const shown = useMemo(() => {
		const words = q.toLowerCase().split(/\s+/).filter(Boolean);
		return iconNames.filter((n) => {
			const e = manifest.icons[n];
			if (group && e.group !== group) return false;
			if (words.some((w) => !SEARCH_TEXT[n].includes(w))) return false;
			const m = marksFor(e, view.theme);
			if (filter === "drawn") return !m.notDrawn;
			if (filter === "missing") return m.notDrawn;
			if (filter === "lucide") return e.source === "lucide";
			if (filter === "standin") return e.standIn !== undefined;
			return true;
		});
	}, [q, group, filter, view.theme]);

	const drawnCount = iconNames.filter((n) => manifest.icons[n].themes[view.theme]).length;

	return (
		<div className="viewer">
			{/* ---- Toolbar ---- */}
			<div className="toolbar">
				<input
					type="search"
					className="search"
					placeholder={`Search ${iconNames.length} icons`}
					value={q}
					onChange={(e) => update({}, { q: e.target.value })}
					autoFocus
				/>
				<ThemeSwitch view={view} onChange={update} />
				<SizeColour view={view} onChange={update} />
			</div>

			<div className="filters">
				<select value={group} onChange={(e) => update({}, { group: e.target.value })} aria-label="Group">
					<option value="">All groups</option>
					{manifest.groups.map((g) => (
						<option key={g.id} value={g.id}>
							{g.label}
						</option>
					))}
				</select>
				<select value={filter} onChange={(e) => update({}, { filter: e.target.value })} aria-label="Filter">
					{FILTERS.map((f) => (
						<option key={f.id} value={f.id}>
							{f.label}
						</option>
					))}
				</select>
				<span className="count">
					{shown.length} shown · {drawnCount} of {iconNames.length} drawn in this theme
				</span>
				<span className="legend">
					<span className="mark not-drawn" /> not drawn yet <span className="mark stand-in">S</span> stand-in{" "}
					<span className="mark lucide">L</span> from Lucide
				</span>
			</div>

			{/* ---- Grid ---- */}
			{shown.length === 0 ? (
				<p className="empty">No icons match.</p>
			) : (
				<ul className="grid" style={{ color: view.color || undefined, ["--tile" as string]: `${Math.max(96, view.size + 48)}px` }}>
					{shown.map((name) => {
						const e = manifest.icons[name];
						return (
							<li key={name}>
								<Link href={`/icon/${name}${viewQuery(view)}`} className="tile" title={e.label}>
									<Icon name={name} theme={view.theme} size={view.size} />
									<span className="tile-name">{name}</span>
									<Marks marks={marksFor(e, view.theme)} />
								</Link>
							</li>
						);
					})}
				</ul>
			)}
		</div>
	);
}
