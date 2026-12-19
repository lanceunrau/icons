"use client";

// ============================================================================
//  Swatch picker, in the style of Warden's (Common SwatchPicker v0.1.1)
// ----------------------------------------------------------------------------
//  Text colour, the eight shared swatches, then Custom with its pop-over
//  (shade square, hue strip, hex field), then up to 4 recent custom colours
//  as smaller circles. Read from Warden; Warden itself is unchanged.
// ============================================================================

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { Icon } from "@/package/src/react.tsx";

// ============================================================================
//  Config
// ============================================================================

/** The shared swatches (Warden BRAND.md › Swatches) */
const PALETTE = [
	{ name: "Crimson", hex: "#A52A3C" },
	{ name: "Umber", hex: "#866440" },
	{ name: "Olive", hex: "#717C40" },
	{ name: "Jade", hex: "#3F8C73" },
	{ name: "Slate", hex: "#5A7590" },
	{ name: "Mauve", hex: "#A07D98" },
	{ name: "Obsidian", hex: "#3A3A3C" },
	{ name: "Snow", hex: "#E9ECEE" },
];

const MAX_RECENT = 4;
const RECENT_KEY = "icons.recentColours";
const CHECK_DARK = "#0B1012";

interface Props {
	/** The picked colour, or "" for the text colour */
	selected: string;
	label: string;
	onPick: (hex: string) => void;
}

// ============================================================================
//  Helpers
// ============================================================================

// ---- Hex ----
function parseHex(text: string): string | null {
	const t = text.trim().replace(/^#/, "");
	if (/^[0-9a-f]{3}$/i.test(t)) return "#" + [...t].map((c) => c + c).join("").toUpperCase();
	if (/^[0-9a-f]{6}$/i.test(t)) return "#" + t.toUpperCase();
	return null;
}

const same = (a: string, b: string) => a.toUpperCase() === b.toUpperCase();
const inPalette = (hex: string) => PALETTE.some((s) => same(s.hex, hex));

// ---- Contrast, so the check shows on every swatch ----
function luminance(hex: string): number {
	const [r, g, b] = [1, 3, 5].map((i) => {
		const c = parseInt(hex.slice(i, i + 2), 16) / 255;
		return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
}

const checkColor = (hex: string) => (contrast(hex, CHECK_DARK) >= contrast(hex, "#FFFFFF") ? CHECK_DARK : "#FFFFFF");

// ---- HSV ----
function toHsv(hex: string): [number, number, number] {
	const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
	const max = Math.max(r, g, b);
	const d = max - Math.min(r, g, b);
	let h = 0;
	if (d) h = max === r ? 60 * (((g - b) / d + 6) % 6) : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
	return [h, max ? d / max : 0, max];
}

function fromHsv(h: number, s: number, v: number): string {
	const f = (n: number) => {
		const k = (n + h / 60) % 6;
		return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
	};
	return (
		"#" +
		[f(5), f(3), f(1)]
			.map((x) => Math.round(x * 255).toString(16).padStart(2, "0"))
			.join("")
			.toUpperCase()
	);
}

// ---- Recent custom colours, kept in this browser ----
function loadRecent(): string[] {
	try {
		const list = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
		return Array.isArray(list) ? list.filter((c): c is string => typeof c === "string" && Boolean(parseHex(c))) : [];
	} catch {
		return [];
	}
}

// ============================================================================
//  UI
// ============================================================================

export function SwatchPicker({ selected, label, onPick }: Props) {
	const [recent, setRecent] = useState<string[]>([]);
	const [open, setOpen] = useState(false);
	const [hsv, setHsv] = useState<[number, number, number]>([0, 0, 0]);
	const [hexText, setHexText] = useState("");
	const hexInput = useRef<HTMLInputElement>(null);
	const customButton = useRef<HTMLButtonElement>(null);
	const host = useRef<HTMLSpanElement>(null);

	// ---- Recents load after the first paint (the page is prerendered) ----
	useEffect(() => {
		// eslint-disable-next-line react-hooks/set-state-in-effect -- reads localStorage once, after hydration
		setRecent(loadRecent());
	}, []);

	// ---- A click outside the pop-over closes it ----
	useEffect(() => {
		if (!open) return;
		const onDown = (e: globalThis.PointerEvent) => {
			if (host.current && !host.current.contains(e.target as Node)) setOpen(false);
		};
		document.addEventListener("pointerdown", onDown);
		return () => document.removeEventListener("pointerdown", onDown);
	}, [open]);

	const [hue, sat, val] = hsv;
	const current = fromHsv(hue, sat, val);
	const recents = recent.filter((c) => !inPalette(c)).slice(0, MAX_RECENT);

	// ---- Handlers ----
	function openCustom() {
		const start = parseHex(selected) ?? "#3F8C73";
		const next = toHsv(start);
		setHsv(next);
		setHexText(fromHsv(...next));
		setOpen(true);
		queueMicrotask(() => hexInput.current?.select());
	}

	function close() {
		setOpen(false);
		customButton.current?.focus();
	}

	/** Done puts the colour at the front of the recent list; the oldest drops off */
	function done() {
		const hex = parseHex(hexText);
		if (!hex) return;
		if (!inPalette(hex)) {
			const next = [hex, ...recent.filter((c) => !same(c, hex))].slice(0, MAX_RECENT);
			setRecent(next);
			try {
				localStorage.setItem(RECENT_KEY, JSON.stringify(next));
			} catch {
				// storage may be off; the list just isn't kept
			}
		}
		onPick(hex);
		close();
	}

	function typed(text: string) {
		setHexText(text);
		const hex = parseHex(text);
		if (hex) setHsv(toHsv(hex));
	}

	/** Pointer down and drag on an area report the position inside it */
	function drag(e: PointerEvent<HTMLDivElement>, moved: (x: number, y: number) => [number, number, number]) {
		const area = e.currentTarget;
		const report = (ev: { clientX: number; clientY: number }) => {
			const r = area.getBoundingClientRect();
			const x = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
			const y = Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height));
			const next = moved(x, y);
			setHsv(next);
			setHexText(fromHsv(...next));
		};
		area.setPointerCapture(e.pointerId);
		report(e);
		area.onpointermove = (ev) => {
			if (area.hasPointerCapture(ev.pointerId)) report(ev);
		};
	}

	function onPopoverKey(e: KeyboardEvent<HTMLDivElement>) {
		if (e.key === "Escape") {
			e.stopPropagation();
			close();
		} else if (e.key === "Enter") {
			done();
		}
	}

	// ---- One round swatch ----
	const swatch = (key: string, hex: string, name: string, small = false) => {
		const on = hex === "" ? selected === "" : Boolean(selected) && same(hex, selected);
		return (
			<button
				key={key}
				className={`sw${small ? " small" : ""}${on ? " on" : ""}${hex === "" ? " text" : ""}`}
				type="button"
				role="radio"
				aria-checked={on}
				aria-label={name}
				title={name}
				style={hex ? ({ "--c": hex } as React.CSSProperties) : undefined}
				onClick={() => onPick(hex)}
			>
				{on && (
					<span className="check" style={hex ? { color: checkColor(hex) } : undefined} aria-hidden="true">
						<Icon name="check" size={small ? 12 : 14} />
					</span>
				)}
			</button>
		);
	};

	return (
		<div className="swatch-picker" role="radiogroup" aria-label={label}>
			{swatch("text", "", "Text colour")}
			{PALETTE.map((s) => swatch(s.hex, s.hex, s.name))}

			{/* ---- Custom, with its pop-over ---- */}
			<span className="custom-host" ref={host}>
				<button
					ref={customButton}
					className={`sw custom${selected && !inPalette(selected) && !recents.some((c) => same(c, selected)) ? " on" : ""}`}
					type="button"
					aria-label="Custom colour"
					title="Custom colour"
					aria-expanded={open}
					onClick={() => (open ? close() : openCustom())}
				>
					<span className="plus" aria-hidden="true">
						<Icon name="plus" size={12} />
					</span>
				</button>

				{open && (
					<div className="swatch-popover" role="dialog" aria-label="Custom colour" tabIndex={-1} onKeyDown={onPopoverKey}>
						<div
							className="square"
							style={{ "--hue": `hsl(${hue} 100% 50%)` } as React.CSSProperties}
							role="slider"
							tabIndex={-1}
							aria-label="Shade"
							aria-valuenow={Math.round(sat * 100)}
							onPointerDown={(e) => drag(e, (x, y) => [hue, x, 1 - y])}
						>
							<span className="thumb" style={{ left: `${sat * 100}%`, top: `${(1 - val) * 100}%` }} />
						</div>
						<div
							className="strip"
							role="slider"
							tabIndex={-1}
							aria-label="Hue"
							aria-valuenow={Math.round(hue)}
							onPointerDown={(e) => drag(e, (x) => [Math.min(x * 360, 359.9), sat, val])}
						>
							<span
								className="thumb hue"
								style={{ left: `${(hue / 360) * 100}%`, background: `hsl(${hue} 100% 50%)` }}
							/>
						</div>
						<div className="hex-row">
							<span className="swatch-preview" style={{ background: current }} />
							<input
								ref={hexInput}
								className="hex"
								type="text"
								aria-label="Hex"
								spellCheck={false}
								value={hexText}
								onChange={(e) => typed(e.target.value)}
							/>
						</div>
						<div className="actions">
							<button className="btn" type="button" onClick={close}>
								Cancel
							</button>
							<button className="btn primary" type="button" onClick={done}>
								Done
							</button>
						</div>
					</div>
				)}
			</span>

			{/* ---- Recent custom colours: after Custom, a little smaller ---- */}
			{recents.map((hex) => swatch(`recent-${hex}`, hex, `Recent custom colour ${hex}`, true))}
		</div>
	);
}
