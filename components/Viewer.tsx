"use client";

// ============================================================================
//  Viewer: every icon, in one section per group, with the icon sidebar
// ============================================================================

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo } from "react";
import { Icon } from "@/package/src/react.tsx";
import { iconNames, manifest, marksFor, viewQuery } from "@/lib/library";
import { SizeColour, ThemeTabs } from "./Controls";
import { IconSidebar } from "./IconSidebar";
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

// ----------------------------------------------------------------------------
//  Viewer
// ----------------------------------------------------------------------------

export function Viewer() {
	const { view, extra, update } = useView(EXTRA_KEYS);
	const { q, group, filter } = extra;

	// ---- The open icon comes from the URL: /icon/<name> ----
	const pathname = usePathname();
	const openName = /^\/icon\/([^/]+)$/.exec(pathname)?.[1];
	const selected = openName && manifest.icons[openName] ? openName : undefined;
	const query = viewQuery(view, extra);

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

	// ---- One section per group, in the manifest's group order ----
	const sections = useMemo(
		() =>
			manifest.groups
				.map((g) => ({ ...g, names: shown.filter((n) => manifest.icons[n].group === g.id) }))
				.filter((g) => g.names.length > 0),
		[shown],
	);

	return (
		<div className={selected ? "viewer with-sidebar" : "viewer"}>
			<div className="viewer-main">
				{/* ---- Theme tabs ---- */}
				<ThemeTabs view={view} onChange={update} />

				{/* ---- Search, size, colour, group, filter ---- */}
				<div className="toolbar">
					<input
						type="search"
						className="search"
						placeholder={`Search ${iconNames.length} icons`}
						value={q}
						onChange={(e) => update({}, { q: e.target.value })}
					/>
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
					<SizeColour view={view} onChange={update} />
				</div>

				<div className="status">
					<span>{shown.length} shown</span>
					<span className="legend">
						<span className="mark not-drawn" /> not drawn yet <span className="mark stand-in">S</span> stand-in{" "}
						<span className="mark lucide">L</span> from Lucide
					</span>
				</div>

				{/* ---- Sections ---- */}
				{sections.length === 0 && <p className="empty">No icons match.</p>}
				{sections.map((s) => (
					<section key={s.id} className="group-section" aria-labelledby={`group-${s.id}`}>
						<h2 id={`group-${s.id}`}>
							{s.label} <span className="group-count">{s.names.length}</span>
						</h2>
						<ul
							className={view.labels ? "grid" : "grid compact"}
							style={{
								color: view.color || undefined,
								["--tile" as string]: `${view.labels ? Math.max(96, view.size + 48) : Math.max(52, view.size + 26)}px`,
							}}
						>
							{s.names.map((name) => {
								const e = manifest.icons[name];
								return (
									<li key={name}>
										<Link
											href={`/icon/${name}${query}`}
											scroll={false}
											className={name === selected ? "tile on" : "tile"}
											title={e.label}
											aria-label={view.labels ? undefined : name}
											aria-current={name === selected ? "true" : undefined}
										>
											<Icon name={name} theme={view.theme} size={view.size} />
											{view.labels && <span className="tile-name">{name}</span>}
											<Marks marks={marksFor(e, view.theme)} />
										</Link>
									</li>
								);
							})}
						</ul>
					</section>
				))}
			</div>

			{/* ---- Right-hand sidebar for the open icon ---- */}
			{selected && <IconSidebar name={selected} view={view} order={(shown as string[]).includes(selected) ? shown : iconNames} query={query} onChange={update} />}
		</div>
	);
}
