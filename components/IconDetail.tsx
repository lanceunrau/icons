"use client";

// ============================================================================
//  Icon detail: every theme side by side, preview, copy and download
// ============================================================================

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/package/src/react.tsx";
import { groupLabel, iconNames, manifest, marksFor, resolveIcon, themes, viewQuery, type ThemeId } from "@/lib/library";
import { SizeColour, ThemeSwitch } from "./Controls";
import { Marks } from "./Marks";
import { useView } from "./useView";

// ----------------------------------------------------------------------------
//  Copy to clipboard, with a short "Copied" on the button
// ----------------------------------------------------------------------------

function CopyButton({ label, text }: { label: string; text: string }) {
	const [done, setDone] = useState(false);
	const copy = async () => {
		try {
			await navigator.clipboard.writeText(text);
			setDone(true);
			setTimeout(() => setDone(false), 1200);
		} catch {
			window.prompt("Copy this:", text);
		}
	};
	return (
		<button type="button" className="button" onClick={copy}>
			{done ? "Copied" : label}
		</button>
	);
}

function download(filename: string, svg: string) {
	const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	a.click();
	setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ----------------------------------------------------------------------------
//  Page
// ----------------------------------------------------------------------------

export function IconDetail({ name }: { name: string }) {
	const { view, update } = useView();
	const entry = manifest.icons[name];
	const icon = resolveIcon(name, view.theme);
	const svg = resolveIcon(name, view.theme, { size: 24 }).svg;
	const pinned = `${view.theme}:${name}`;
	const react = `<Icon name="${name}" theme="${view.theme}" size={${view.size}} />`;

	// ---- Previous and next icon, in name order ----
	const i = iconNames.indexOf(name as (typeof iconNames)[number]);
	const prev = iconNames[(i - 1 + iconNames.length) % iconNames.length];
	const next = iconNames[(i + 1) % iconNames.length];
	const q = viewQuery(view);

	return (
		<div className="detail" style={{ color: view.color || undefined }}>
			{/* ---- Heading ---- */}
			<nav className="crumbs">
				<Link href={`/${q}`}>All icons</Link>
				<span>
					<Link href={`/icon/${prev}${q}`}>← {prev}</Link> · <Link href={`/icon/${next}${q}`}>{next} →</Link>
				</span>
			</nav>
			<h1>
				{entry.label} <code>{name}</code>
			</h1>
			<p className="meta">
				{groupLabel(entry.group)}
				{entry.aliases.length > 0 && <> · also {entry.aliases.map((a) => <code key={a}>{a}</code>)}</>}
				{entry.tags.length > 0 && <> · {entry.tags.join(", ")}</>}
			</p>

			{/* ---- Every theme side by side ---- */}
			<section className="compare" aria-label="All themes">
				{themes.map((t) => {
					const marks = marksFor(entry, t.id as ThemeId);
					return (
						<button
							key={t.id}
							type="button"
							className={view.theme === t.id ? "compare-cell on" : "compare-cell"}
							onClick={() => update({ theme: t.id as ThemeId })}
						>
							<Icon name={name} theme={t.id} size={64} />
							<span className="compare-name">{t.name}</span>
							<Marks marks={marks} long />
						</button>
					);
				})}
			</section>

			{/* ---- Preview with controls ---- */}
			<section className="preview-panel">
				<div className="preview" style={{ minHeight: Math.max(160, view.size + 64) }}>
					<Icon name={name} theme={view.theme} size={view.size} title={entry.label} />
				</div>
				<div className="preview-controls">
					<ThemeSwitch view={view} onChange={update} />
					<SizeColour view={view} onChange={update} />
					<div className="actions">
						<CopyButton label="Copy name" text={name} />
						<CopyButton label={`Copy ${pinned}`} text={pinned} />
						<CopyButton label="Copy SVG" text={svg} />
						<CopyButton label="Copy React" text={react} />
						<button type="button" className="button" onClick={() => download(`${name}-${view.theme}.svg`, svg)}>
							Download SVG
						</button>
					</div>
					<pre className="snippet">{react}</pre>
				</div>
			</section>

			{/* ---- Where the drawing comes from ---- */}
			<section className="source">
				{!icon.drawn && !entry.fixed && (
					<p>
						{themes.find((t) => t.id === view.theme)?.name} hasn&apos;t drawn this icon yet, so it shows the Modern shape at
						this theme&apos;s stroke.
					</p>
				)}
				{entry.source === "lucide" && (
					<p>
						The Modern drawing is {typeof entry.standIn === "string" ? <>borrowed from <Link href={`/icon/${entry.standIn}${q}`}>{entry.standIn}</Link>, </> : ""}
						copied from Lucide{entry.lucide ? <> (<code>{entry.lucide}</code>)</> : ""}, ISC licence.
					</p>
				)}
				{entry.standIn === true && <p>The Modern drawing is a stand-in: it shows a different thing until this icon is drawn.</p>}
				{typeof entry.standIn === "string" && entry.source !== "lucide" && (
					<p>
						The Modern drawing is a stand-in, borrowed from <Link href={`/icon/${entry.standIn}${q}`}>{entry.standIn}</Link>.
					</p>
				)}
			</section>
		</div>
	);
}
