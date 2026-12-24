"use client";

// ============================================================================
//  Site navigation: links in the header, a menu on phones
// ============================================================================

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { IconButton } from "@/package/src/controls/index.ts";

const PAGES = [
	{ href: "/", label: "Icons" },
	{ href: "/controls", label: "Controls" },
	{ href: "/colors-and-type", label: "Colors and type" },
];

export function SiteNav() {
	const pathname = usePathname();
	const [open, setOpen] = useState(false);
	const current = (href: string) => pathname === href || (href === "/" && pathname.startsWith("/icon/"));

	return (
		<nav
			className="site-nav"
			aria-label="Pages"
			onKeyDown={(e) => {
				if (e.key === "Escape") setOpen(false);
			}}
			onBlur={(e) => {
				if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
			}}
		>
			<IconButton icon={open ? "close" : "list"} label="Menu" size={22} className="site-menu-button" aria-expanded={open} onClick={() => setOpen(!open)} />
			<div className={open ? "site-pages open" : "site-pages"}>
				{PAGES.map((p) => (
					<Link key={p.href} href={p.href} aria-current={current(p.href) ? "page" : undefined} onClick={() => setOpen(false)}>
						{p.label}
					</Link>
				))}
			</div>
		</nav>
	);
}
