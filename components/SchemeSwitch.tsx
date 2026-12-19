"use client";

// ============================================================================
//  Light / dark switch
// ----------------------------------------------------------------------------
//  Follows the system until you pick one; the pick is saved in this browser.
//  <html data-scheme="light|dark"> drives the colours in globals.css.
// ============================================================================

import { useSyncExternalStore } from "react";
import { Icon } from "@/package/src/react.tsx";

const KEY = "icons-scheme";

/** Runs in <head> before paint: applies the saved pick */
export const SCHEME_SCRIPT = `try{var s=localStorage.getItem("${KEY}");if(s==="light"||s==="dark")document.documentElement.dataset.scheme=s}catch(e){}`;

// ----------------------------------------------------------------------------
//  The scheme in use: the saved pick, else the system's
// ----------------------------------------------------------------------------

const listeners = new Set<() => void>();

function current(): "light" | "dark" {
	const picked = document.documentElement.dataset.scheme;
	if (picked === "light" || picked === "dark") return picked;
	return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function subscribe(fn: () => void) {
	listeners.add(fn);
	const media = window.matchMedia("(prefers-color-scheme: dark)");
	media.addEventListener("change", fn);
	return () => {
		listeners.delete(fn);
		media.removeEventListener("change", fn);
	};
}

export function SchemeSwitch() {
	const scheme = useSyncExternalStore(subscribe, current, () => "light" as const);
	const next = scheme === "dark" ? "light" : "dark";

	const toggle = () => {
		document.documentElement.dataset.scheme = next;
		try {
			localStorage.setItem(KEY, next);
		} catch {
			// Private mode: the pick lasts until reload
		}
		listeners.forEach((fn) => fn());
	};

	return (
		<button type="button" className="scheme-switch" onClick={toggle} aria-label={`Switch to ${next} mode`} title={`Switch to ${next} mode`}>
			<Icon name={scheme === "dark" ? "sun" : "moon"} size={18} />
		</button>
	);
}
