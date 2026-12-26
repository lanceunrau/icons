// ============================================================================
//  Root layout
// ============================================================================

import type { Metadata } from "next";
import Link from "next/link";
import { SchemeSwitch, SCHEME_SCRIPT } from "@/components/SchemeSwitch";
import { SiteNav } from "@/components/SiteNav";
import { Icon } from "@/package/src/react.tsx";
import "@/ui/tokens.css";
import "@/ui/controls.css";
import "./globals.css";

export const metadata: Metadata = {
	title: { default: "Foundry", template: "%s · Foundry" },
	description: "Lance's shared visual library: icons, controls, colors and type.",
	metadataBase: new URL("https://foundry.lanceunrau.com"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				{/* ---- Light or dark before first paint, so there's no flash ---- */}
				<script dangerouslySetInnerHTML={{ __html: SCHEME_SCRIPT }} />
			</head>
			<body>
				<header className="site-header">
					<Link href="/" className="site-title">
						<Icon name="logo-foundry" size={26} />
						Foundry
					</Link>
					<SiteNav />
					<div className="site-actions">
						<a className="site-link" href="https://github.com/lanceunrau/foundry">
							GitHub
						</a>
						<SchemeSwitch />
					</div>
				</header>
				<main>{children}</main>
			</body>
		</html>
	);
}
