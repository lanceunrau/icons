"use client";

// ============================================================================
//  Icon sidebar: one icon in every theme, preview sizes, copy and download
// ----------------------------------------------------------------------------
//  Opens on the right when the URL is /icon/<name>. Escape or × closes it;
//  the arrow keys step through the icons shown in the grid.
// ============================================================================

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/package/src/react.tsx";
import { fallbackNote, groupLabel, isFallback, manifest, resolveIcon, themes, type ThemeId, type ViewSettings } from "@/lib/library";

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
		<button type="button" className="btn btn--small" onClick={copy}>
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
//  Sidebar
// ----------------------------------------------------------------------------

interface Props {
	name: string;
	view: ViewSettings;
	/** Icons in grid order, for previous and next */
	order: readonly string[];
	/** Query string to keep on links (theme, size, colour, search) */
	query: string;
	onChange: (next: Partial<ViewSettings>) => void;
}

const PREVIEW_SIZES = [16, 20, 24, 32, 48];

export function IconSidebar({ name, view, order, query, onChange }: Props) {
	const router = useRouter();
	const entry = manifest.icons[name];
	const icon = resolveIcon(name, view.theme);
	const svg = resolveIcon(name, view.theme, { size: 24 }).svg;
	const pinned = `${view.theme}:${name}`;
	const react = `<Icon name="${name}" theme="${view.theme}" size={${view.size}} />`;
	const themeName = themes.find((t) => t.id === view.theme)?.name;

	// ---- Previous and next, in grid order ----
	const i = order.indexOf(name);
	const prev = order[(i - 1 + order.length) % order.length];
	const next = order[(i + 1) % order.length];

	// ---- Keyboard: Escape closes, arrows step ----
	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
			if (e.key === "Escape") router.push(`/${query}`, { scroll: false });
			if (e.key === "ArrowLeft") router.push(`/icon/${prev}${query}`, { scroll: false });
			if (e.key === "ArrowRight") router.push(`/icon/${next}${query}`, { scroll: false });
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [router, query, prev, next]);

	return (
		<aside className="sidebar" aria-label={`${entry.label} icon`} style={{ color: view.color || undefined }}>
			{/* ---- Heading ---- */}
			<div className="sidebar-head">
				<div>
					<h1>{entry.label}</h1>
					<code className="sidebar-name">{name}</code>
				</div>
				<div className="sidebar-nav">
					<Link href={`/icon/${prev}${query}`} scroll={false} className="icon-button" title={`Previous: ${prev}`}>
						<Icon name="chevron-left" size={18} />
					</Link>
					<Link href={`/icon/${next}${query}`} scroll={false} className="icon-button" title={`Next: ${next}`}>
						<Icon name="chevron-right" size={18} />
					</Link>
					<Link href={`/${query}`} scroll={false} className="icon-button" title="Close (Esc)">
						<Icon name="close" size={18} />
					</Link>
				</div>
			</div>
			<p className="meta">
				{groupLabel(entry.group)}
				{entry.aliases.length > 0 && <> · also {entry.aliases.map((a) => <code key={a}>{a}</code>)}</>}
			</p>
			{entry.tags.length > 0 && <p className="meta tags">{entry.tags.join(", ")}</p>}

			{/* ---- Large preview ---- */}
			<div className="preview">
				<Icon name={name} theme={view.theme} size={Math.max(96, view.size)} title={entry.label} />
			</div>
			<div className="preview-sizes">
				{PREVIEW_SIZES.map((s) => (
					<span key={s} className="preview-size">
						<Icon name={name} theme={view.theme} size={s} />
						<span>{s}</span>
					</span>
				))}
			</div>

			{/* ---- Every theme side by side ---- */}
			<h2>All themes</h2>
			<div className="compare">
				{themes.map((t) => (
					<button
						key={t.id}
						type="button"
						className={`compare-cell${view.theme === t.id ? " on" : ""}${isFallback(entry, t.id as ThemeId) ? " fallback" : ""}`}
						title={isFallback(entry, t.id as ThemeId) ? fallbackNote(entry.label, t.id as ThemeId) : undefined}
						onClick={() => onChange({ theme: t.id as ThemeId })}
					>
						<Icon name={name} theme={t.id} size={40} />
						<span className="compare-name">{t.name}</span>
					</button>
				))}
			</div>

			{/* ---- Copy and download ---- */}
			<h2>Use it</h2>
			<div className="actions">
				<CopyButton label="Copy name" text={name} />
				<CopyButton label={`Copy ${pinned}`} text={pinned} />
				<CopyButton label="Copy SVG" text={svg} />
				<CopyButton label="Copy React" text={react} />
				<button type="button" className="btn btn--small" onClick={() => download(`${name}-${view.theme}.svg`, svg)}>
					Download SVG
				</button>
			</div>
			<pre className="snippet">{react}</pre>

			{/* ---- Where the drawing comes from ---- */}
			<div className="source">
				{!icon.drawn && !entry.fixed && <p>{themeName} hasn&apos;t drawn this icon yet, so it shows the Modern shape at this theme&apos;s stroke.</p>}
				{entry.source === "lucide" && (
					<p>
						The Modern drawing is{" "}
						{typeof entry.standIn === "string" ? (
							<>
								borrowed from{" "}
								<Link href={`/icon/${entry.standIn}${query}`} scroll={false}>
									{entry.standIn}
								</Link>
								,{" "}
							</>
						) : null}
						copied from Lucide{entry.lucide ? <> (<code>{entry.lucide}</code>)</> : null}, ISC licence.
					</p>
				)}
				{entry.standIn === true && <p>The Modern drawing is a stand-in: it shows a different thing until this icon is drawn.</p>}
				{typeof entry.standIn === "string" && entry.source !== "lucide" && (
					<p>
						The Modern drawing is a stand-in, borrowed from{" "}
						<Link href={`/icon/${entry.standIn}${query}`} scroll={false}>
							{entry.standIn}
						</Link>
						.
					</p>
				)}
			</div>
		</aside>
	);
}
