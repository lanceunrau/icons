// ============================================================================
//  Root layout
// ============================================================================

import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { SchemeSwitch, SCHEME_SCRIPT } from "@/components/SchemeSwitch";
import "./globals.css";

export const metadata: Metadata = {
	title: { default: "Icons", template: "%s · Icons" },
	description: "Lance's shared icon library: one set of names, drawn by four themes.",
	metadataBase: new URL("https://icons.lanceunrau.com"),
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
						Icons
					</Link>
					<div className="site-actions">
						<a className="site-link" href="https://github.com/lanceunrau/icons">
							GitHub
						</a>
						<SchemeSwitch />
					</div>
				</header>
				<main>{children}</main>
				<Footer />
			</body>
		</html>
	);
}
